import { AudioEngine } from "./audio";
import { CanvasEngine } from "./canvas/CanvasEngine";
import { vibrate } from "./haptics";
import { DEFAULT_STATE, THEMES, type MetronomeState, type VisualizerType } from "./types";

type Listener = () => void;

const SCHEDULE_AHEAD_TIME = 0.1;
const LOOKAHEAD = 25;
const STORAGE_KEY = "precisionMetronome";

// Safe storage: localStorage with an in-memory fallback (mirrors reference).
const safeStorage = {
  _data: {} as Record<string, string>,
  setItem: (id: string, val: string): void => {
    try {
      localStorage.setItem(id, val);
    } catch {
      safeStorage._data[id] = val;
    }
  },
  getItem: (id: string): string | null => {
    try {
      return localStorage.getItem(id);
    } catch {
      return safeStorage._data[id] || null;
    }
  },
  removeItem: (id: string): void => {
    try {
      localStorage.removeItem(id);
    } catch {
      delete safeStorage._data[id];
    }
  },
};

/**
 * Central mutable metronome engine: mutable state + external store for React,
 * lookahead Web Audio scheduler, DOM visualizers, canvas engine and
 * safeStorage persistence. Mirrors the reference implementation's mechanics 1:1.
 */
export class MetronomeEngine {
  state: MetronomeState = { ...DEFAULT_STATE };
  currentBeat = 0;

  private audio = new AudioEngine();
  private canvas: CanvasEngine;

  private nextNoteTime = 0;
  private timerID: ReturnType<typeof setTimeout> | null = null;
  private domAnimationID: number | null = null;
  private lastTickBeat = -1;
  private startTime = 0;
  private tapTimes: number[] = [];
  private attached = false;
  private concreteTheme = "walnut";

  private snapshot: MetronomeState = { ...DEFAULT_STATE };
  private listeners = new Set<Listener>();

  constructor() {
    this.canvas = new CanvasEngine({
      getState: () => this.state,
      getAudibleTime: () => this.audio.audibleTime,
      getStartTime: () => this.startTime,
    });
  }

  // --- External store (React binds to snapshot via useSyncExternalStore) ---

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): MetronomeState => this.snapshot;

  private commit(): void {
    this.state.activeTheme = this.getActiveTheme();
    this.snapshot = { ...this.state };
    this.listeners.forEach((l) => l());
  }

  setState(patch: Partial<MetronomeState>): void {
    this.state = { ...this.state, ...patch };
    this.commit();
    this.saveSettings();
  }

  // --- DOM helpers ---

  private el<T extends HTMLElement = HTMLElement>(id: string): T | null {
    return document.getElementById(id) as T | null;
  }

  getCssVar(name: string): string {
    return getComputedStyle(document.body).getPropertyValue(name).trim();
  }

  vibrate(pattern: number | number[]): void {
    vibrate(this.state, pattern);
  }

  // --- Lifecycle / attach ---

  attach(): void {
    if (this.attached || typeof window === "undefined") return;
    this.attached = true;
    this.loadSettings();
    this.concreteTheme = this.resolveTheme();
    this.commit();
    const canvas = this.el<HTMLCanvasElement>("visCanvas");
    const stage = this.el("visualizerStage");
    if (canvas && stage) this.canvas.attach(canvas, stage);
    this.canvas.resize();
    window.addEventListener("resize", this.handleWindowResize);
    this.applyAmbientColor();
    if (this.state.visualizer === "canvas") this.canvas.start();
  }

  detach(): void {
    if (!this.attached) return;
    this.attached = false;
    window.removeEventListener("resize", this.handleWindowResize);
    this.canvas.stop();
    this.stop();
  }

  private handleWindowResize = (): void => {
    this.canvas.resize();
    if (this.state.visualizer === "canvas") this.canvas.start();
  };

  resizeCanvas(): void {
    this.canvas.resize();
  }

  // --- Audio / scheduler ---

  private initAudio(): void {
    this.audio.init();
  }

  private nextNote(): void {
    this.nextNoteTime += 60.0 / this.state.bpm;
    this.currentBeat = (this.currentBeat + 1) % this.state.beatsPerMeasure;
  }

  private scheduleNote(beatNumber: number, time: number): void {
    const isAccent = beatNumber === 0 && this.state.accent;
    this.audio.playClick(this.state, time, isAccent, beatNumber);

    const delay = Math.max(0, (time - this.audio.audibleTime) * 1000);
    setTimeout(() => {
      this.vibrate(isAccent ? 80 : 50);
    }, delay);
  }

  private scheduler = (): void => {
    while (this.nextNoteTime < this.audio.currentTime + SCHEDULE_AHEAD_TIME) {
      this.scheduleNote(this.currentBeat, this.nextNoteTime);
      this.nextNote();
    }
    this.timerID = setTimeout(this.scheduler, LOOKAHEAD);
  };

  // --- Animation loop (DOM visuals are frame-based, audio-lookahead aligned) ---

  private animateDOMVisuals = (): void => {
    if (this.state.isPlaying) {
      const audible = this.audio.audibleTime;
      const now = Math.max(audible, this.startTime);
      const elapsed = now - this.startTime;
      const beatDuration = 60.0 / this.state.bpm;
      const continuousBeat = elapsed / beatDuration;

      const exactBeatIndex = Math.floor(continuousBeat) % this.state.beatsPerMeasure;
      const beatPhase = continuousBeat - Math.floor(continuousBeat);

      // Beat *crossing* on the raw, unclamped clock. Fires exactly once per
      // beat (a narrow phase-window check can skip the whole window when the
      // rAF sample grid lands past it — a "missing" pulse at high BPM), and
      // never before the first click is audible at the speaker (the clamped
      // elapsed would otherwise flash beat 0 immediately on Play).
      const rawBeat = (audible - this.startTime) / beatDuration;
      const newBeat = audible >= this.startTime && Math.floor(rawBeat) !== this.lastTickBeat;
      this.lastTickBeat = Math.floor(rawBeat);

      if (this.state.visualizer === "pendulum" && this.state.motion) {
        const rod = this.el("pendulumRod");
        if (rod) {
          const angle = Math.cos(continuousBeat * Math.PI) * this.state.swingAngle;
          rod.style.transform = `rotate(${angle}deg)`;
        }
      } else if (this.state.visualizer === "chrono") {
        const hand = this.el("chronoHandContainer");
        if (hand) {
          hand.style.transform = `rotate(${(continuousBeat / this.state.beatsPerMeasure) * 360}deg)`;
        }
        const markers = document.querySelectorAll(".chrono-beat-marker");
        markers.forEach((m, i) => m.classList.toggle("active", i === exactBeatIndex));
      } else if (this.state.visualizer === "led") {
        const ledOrb = this.el("ledOrb");
        const bars = document.querySelectorAll(".led-bar");
        if (ledOrb && bars.length > 0) {
          if (newBeat) ledOrb.classList.add("tick");
          else ledOrb.classList.remove("tick");

          if (this.state.ledStyle === "matrix") {
            const barsPerBeat = bars.length / this.state.beatsPerMeasure;
            bars.forEach((bar, i) => {
              if (i >= exactBeatIndex * barsPerBeat && i < (exactBeatIndex + 1) * barsPerBeat) {
                bar.classList.add("active");
              } else {
                bar.classList.remove("active");
              }
            });
          } else {
            bars.forEach((bar, i) => bar.classList.toggle("active", i === exactBeatIndex));
          }
        }
      }

      if (newBeat) {
        this.el("bpmValue")?.classList.add("tick");
        const accentBeat = this.state.accent && exactBeatIndex === 0;
        this.el("bpmValue")?.classList.toggle("accent-beat", accentBeat);
        if (this.state.ambientMode === "pulse") {
          this.el("ambientBg")?.classList.add("active");
          this.el("metronomeHousing")?.classList.add("beat-flash");
          this.el("metronomeHousing")?.classList.toggle("accent-beat", accentBeat);
        }
      } else if (beatPhase > 0.1) {
        this.el("bpmValue")?.classList.remove("tick");
        this.el("bpmValue")?.classList.remove("accent-beat");
        this.el("ambientBg")?.classList.remove("active");
        this.el("metronomeHousing")?.classList.remove("beat-flash");
        this.el("metronomeHousing")?.classList.remove("accent-beat");
      }
    }
    this.domAnimationID = requestAnimationFrame(this.animateDOMVisuals);
  };

  // --- Playback ---

  /**
   * Diagnostic snapshot for the hidden `?dbg=1` overlay (A/V sync tuning).
   */
  debugClock(): {
    bpm: number;
    isPlaying: boolean;
    startTime: number;
    elapsed: number;
    currentTime: number;
    contextTime: number;
    latency: number;
    audible: number;
    phaseErrMs: number;
  } {
    const snap = this.audio.debugSnapshot();
    const elapsed = this.state.isPlaying
      ? Math.max(snap.audible, this.startTime) - this.startTime
      : 0;
    return {
      ...snap,
      bpm: this.state.bpm,
      isPlaying: this.state.isPlaying,
      startTime: this.startTime,
      elapsed: Math.round(elapsed * 1000),
    };
  }

  togglePlay(): void {
    this.initAudio();
    this.vibrate(20);
    if (this.state.isPlaying) this.stop();
    else this.play();
  }

  play(): void {
    this.audio.resetClock();
    this.lastTickBeat = -1;
    this.setState({ isPlaying: true });
    this.currentBeat = 0;
    this.nextNoteTime = this.audio.currentTime + 0.1;
    this.startTime = this.nextNoteTime;
    this.scheduler();
    this.animateDOMVisuals();
    if (this.state.visualizer === "canvas") this.canvas.start();
  }

  stop(): void {
    this.lastTickBeat = -1;
    this.setState({ isPlaying: false });
    if (this.timerID !== null) {
      clearTimeout(this.timerID);
      this.timerID = null;
    }
    if (this.domAnimationID !== null) {
      cancelAnimationFrame(this.domAnimationID);
      this.domAnimationID = null;
    }
    this.el("bpmValue")?.classList.remove("tick");
    this.el("bpmValue")?.classList.remove("accent-beat");
    this.el("ambientBg")?.classList.remove("active");
    this.el("metronomeHousing")?.classList.remove("beat-flash");
    this.el("metronomeHousing")?.classList.remove("accent-beat");

    if (this.state.visualizer === "pendulum") {
      const rod = this.el("pendulumRod");
      if (rod) rod.style.transform = "rotate(0deg)";
    }
    if (this.state.visualizer === "chrono") {
      const hand = this.el("chronoHandContainer");
      if (hand) hand.style.transform = "rotate(0deg)";
      document.querySelectorAll(".chrono-beat-marker").forEach((d) => d.classList.remove("active"));
    }
    if (this.state.visualizer === "led") {
      this.el("ledOrb")?.classList.remove("tick");
      document.querySelectorAll(".led-bar").forEach((b) => b.classList.remove("active"));
    }
    if (this.state.sound === "voice" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  restartIfPlaying(): void {
    if (this.state.isPlaying) {
      this.stop();
      this.play();
    }
  }

  // --- Settings ---

  setTimeSignature(beats: number, text: string, moreActive: boolean): void {
    this.setState({ beatsPerMeasure: beats, timeSigText: text, moreActive });
    this.restartIfPlaying();
  }

  handleTap(): void {
    this.vibrate(10);
    const now = performance.now();
    if (this.tapTimes.length > 0 && now - this.tapTimes[this.tapTimes.length - 1] > 2000) {
      this.tapTimes = [];
    }
    this.tapTimes.push(now);
    if (this.tapTimes.length > 4) this.tapTimes.shift();
    if (this.tapTimes.length >= 2) {
      let totalInterval = 0;
      for (let i = 1; i < this.tapTimes.length; i++) totalInterval += this.tapTimes[i] - this.tapTimes[i - 1];
      const tappedBPM = Math.round(60000 / (totalInterval / (this.tapTimes.length - 1)));
      if (tappedBPM >= 40 && tappedBPM <= 240) {
        this.setState({ bpm: tappedBPM });
      }
    }
  }

  selectMainVisualizer(visualizer: Exclude<VisualizerType, "canvas">): void {
    this.vibrate(10);
    this.setState({ visualizer });
    this.canvas.stop();
    this.restartIfPlaying();
  }

  selectCanvasStyle(style: string): void {
    this.vibrate(10);
    this.setState({ visualizer: "canvas", canvasStyle: style });
    this.canvas.start();
    this.restartIfPlaying();
  }

  selectPendulumStyle(style: MetronomeState["pendulumStyle"]): void {
    this.vibrate(10);
    this.setState({ pendulumStyle: style });
    this.restartIfPlaying();
  }

  selectChronoStyle(style: MetronomeState["chronoStyle"]): void {
    this.vibrate(10);
    this.setState({ chronoStyle: style });
    this.restartIfPlaying();
  }

  selectLedStyle(style: MetronomeState["ledStyle"]): void {
    this.vibrate(10);
    this.setState({ ledStyle: style });
    this.restartIfPlaying();
  }

  selectSound(sound: MetronomeState["sound"]): void {
    this.vibrate(10);
    this.setState({ sound });
  }

  selectAmbientMode(mode: MetronomeState["ambientMode"]): void {
    this.vibrate(10);
    this.setState({ ambientMode: mode });
  }

  setAmbientColor(hex: string): void {
    this.setState({ ambientColor: hex });
    this.applyAmbientColor();
  }

  setGlowOpacity(opacity: number): void {
    this.setState({ glowOpacity: opacity });
    this.applyAmbientColor();
  }

  selectTheme(theme: string): void {
    this.vibrate(10);
    this.state.theme = theme;
    this.concreteTheme = this.resolveTheme();
    this.commit();
    this.saveSettings();
    this.applyAmbientColor();
  }

  /**
   * A "random" theme selection resolves to a concrete theme kept stable for the
   * session (until Random is picked again). Every other value passes through.
   */
  getActiveTheme(): string {
    return this.concreteTheme;
  }

  private resolveTheme(): string {
    const chosen = this.state.theme;
    if (chosen !== "random") return chosen;
    const candidates = THEMES.filter((t) => t !== this.concreteTheme);
    return candidates[Math.floor(Math.random() * candidates.length)] ?? this.concreteTheme;
  }

  private applyAmbientColor(): void {
    if (typeof document === "undefined") return;
    const hex = this.state.ambientColor;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    document.documentElement.style.setProperty(
      "--ambient-color",
      `rgba(${r}, ${g}, ${b}, ${this.state.glowOpacity})`
    );
  }

  toggleAccent(): void {
    this.vibrate(10);
    this.setState({ accent: !this.state.accent });
  }

  toggleMotion(): void {
    this.vibrate(10);
    this.setState({ motion: !this.state.motion });
  }

  toggleHaptics(): void {
    this.setState({ haptics: !this.state.haptics });
    if (this.state.haptics) this.vibrate(30);
  }

  // --- Reset: clear cache + storage, refresh page, closes dialog ---

  resetSettings(): void {
    if (typeof window === "undefined") return;
    if (
      window.confirm(
        "Are you sure you want to reset all settings to default? This will clear the cache and refresh the page."
      )
    ) {
      safeStorage.removeItem(STORAGE_KEY);
      window.location.reload();
    }
  }

  // --- State persistence ---

  private saveSettings(): void {
    const settingsToSave = {
      bpm: this.state.bpm,
      beatsPerMeasure: this.state.beatsPerMeasure,
      timeSigText: this.state.timeSigText,
      sound: this.state.sound,
      accentVolume: this.state.accentVolume,
      regularVolume: this.state.regularVolume,
  accent: this.state.accent,
  motion: this.state.motion,
  haptics: this.state.haptics,
  hapticIntensity: this.state.hapticIntensity,
      swingAngle: this.state.swingAngle,
      visualizer: this.state.visualizer,
      pendulumStyle: this.state.pendulumStyle,
      chronoStyle: this.state.chronoStyle,
      ledStyle: this.state.ledStyle,
      canvasStyle: this.state.canvasStyle,
      ambientMode: this.state.ambientMode,
      glowOpacity: this.state.glowOpacity,
      ambientColor: this.state.ambientColor,
      theme: this.state.theme,
    };
    safeStorage.setItem(STORAGE_KEY, JSON.stringify(settingsToSave));
  }

  private loadSettings(): void {
    if (typeof window === "undefined") return;
    const savedStr = safeStorage.getItem(STORAGE_KEY);
    if (!savedStr) return;
    try {
      const saved = JSON.parse(savedStr);
      Object.assign(this.state, saved);

      const validThemes = ["random", ...THEMES];
      if (!validThemes.includes(this.state.theme)) this.state.theme = "random";

      const validVisualizers = ["pendulum", "chrono", "led", "canvas"];
      if (!validVisualizers.includes(this.state.visualizer)) this.state.visualizer = "pendulum";

      const validPStyles = ["classic", "neon", "baton", "fork", "bell"];
      if (!validPStyles.includes(this.state.pendulumStyle)) this.state.pendulumStyle = "classic";

      const validCStyles = ["classic", "minimal", "radar"];
      if (!validCStyles.includes(this.state.chronoStyle)) this.state.chronoStyle = "classic";

      const validLStyles = ["orb", "matrix"];
      if (!validLStyles.includes(this.state.ledStyle)) this.state.ledStyle = "orb";

      if (isNaN(this.state.bpm) || this.state.bpm < 40 || this.state.bpm > 240) this.state.bpm = 120;
      if (isNaN(this.state.beatsPerMeasure) || this.state.beatsPerMeasure < 1) this.state.beatsPerMeasure = 4;
      if (isNaN(this.state.swingAngle)) this.state.swingAngle = 35;
      if (isNaN(this.state.glowOpacity)) this.state.glowOpacity = 0.5;
  if (isNaN(this.state.accentVolume)) this.state.accentVolume = 0.8;
  if (isNaN(this.state.regularVolume)) this.state.regularVolume = 0.5;
  if (typeof this.state.hapticIntensity !== "number" || this.state.hapticIntensity < 0 || this.state.hapticIntensity > 1) this.state.hapticIntensity = 1;
  if (typeof this.state.hapticIntensity !== "number" || this.state.hapticIntensity < 0 || this.state.hapticIntensity > 1) this.state.hapticIntensity = 1;
    } catch (e) {
      console.error("Failed to parse settings, resetting.", e);
      safeStorage.removeItem(STORAGE_KEY);
    }
  }
}
