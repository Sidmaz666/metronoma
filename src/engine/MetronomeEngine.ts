import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import { AudioEngine } from "./audio";
import { vibrate } from "./haptics";
import {
  DEFAULT_STATE,
  IDLE_VISUAL_FRAME,
  THEMES,
  type MetronomeState,
  type VisualFrame,
  type VisualizerType,
} from "./types";

type Listener = () => void;
type VisualListener = (frame: VisualFrame) => void;

const SCHEDULE_AHEAD_TIME = 0.1;
const LOOKAHEAD = 25;
const STORAGE_KEY = "precisionMetronome";

/**
 * Central mutable metronome engine for React Native:
 * mutable state + external store, lookahead scheduler, visual beat subscription,
 * AsyncStorage persistence. No DOM / CanvasEngine attach.
 */
export class MetronomeEngine {
  state: MetronomeState = { ...DEFAULT_STATE };
  currentBeat = 0;

  private audio = new AudioEngine();

  private nextNoteTime = 0;
  private timerID: ReturnType<typeof setTimeout> | null = null;
  private visualAnimationID: number | null = null;
  private lastTickBeat = -1;
  private startTime = 0;
  private tapTimes: number[] = [];
  private attached = false;
  private concreteTheme = "walnut";
  private audioReady = false;

  private snapshot: MetronomeState = { ...DEFAULT_STATE };
  private listeners = new Set<Listener>();

  private visualFrame: VisualFrame = { ...IDLE_VISUAL_FRAME };
  private visualListeners = new Set<VisualListener>();

  // --- External store (React binds via useSyncExternalStore) ---

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): MetronomeState => this.snapshot;

  /** Subscribe to visual beat clock frames for Reanimated / Skia. */
  subscribeVisual = (listener: VisualListener): (() => void) => {
    this.visualListeners.add(listener);
    listener(this.visualFrame);
    return () => {
      this.visualListeners.delete(listener);
    };
  };

  getVisualFrame = (): VisualFrame => this.visualFrame;

  private commit(): void {
    this.state.activeTheme = this.getActiveTheme();
    this.snapshot = { ...this.state };
    this.listeners.forEach((l) => l());
  }

  private pushVisual(frame: VisualFrame): void {
    this.visualFrame = frame;
    this.visualListeners.forEach((l) => l(frame));
  }

  setState(patch: Partial<MetronomeState>): void {
    this.state = { ...this.state, ...patch };
    this.commit();
    void this.saveSettings();
  }

  vibrate(pattern: number | number[]): void {
    vibrate(this.state, pattern);
  }

  // --- Lifecycle ---

  async attach(): Promise<void> {
    if (this.attached) return;
    this.attached = true;
    await this.loadSettings();
    this.concreteTheme = this.resolveTheme();
    this.commit();
    this.startVisualLoop();
  }

  detach(): void {
    if (!this.attached) return;
    this.attached = false;
    this.stop();
    if (this.visualAnimationID !== null) {
      cancelAnimationFrame(this.visualAnimationID);
      this.visualAnimationID = null;
    }
  }

  // --- Audio / scheduler ---

  private async ensureAudio(): Promise<void> {
    if (this.audioReady) return;
    await this.audio.init();
    this.audioReady = true;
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

  // --- Visual loop (push beat phase; no DOM) ---

  private idleStartMs = 0;

  private animateVisuals = (): void => {
    if (this.state.isPlaying) {
      const audible = this.audio.audibleTime;
      const now = Math.max(audible, this.startTime);
      const elapsed = now - this.startTime;
      const beatDuration = 60.0 / this.state.bpm;
      const continuousBeat = elapsed / beatDuration;
      const exactBeatIndex = Math.floor(continuousBeat) % this.state.beatsPerMeasure;
      const beatPhase = continuousBeat - Math.floor(continuousBeat);

      const rawBeat = (audible - this.startTime) / beatDuration;
      const newBeat = audible >= this.startTime && Math.floor(rawBeat) !== this.lastTickBeat;
      this.lastTickBeat = Math.floor(rawBeat);

      this.pushVisual({
        continuousBeat,
        exactBeatIndex,
        beatPhase,
        newBeat,
        audible,
        isPlaying: true,
      });
    } else {
      // Idle canvas clock — half-speed continuousBeat like web CanvasEngine.
      if (!this.idleStartMs) this.idleStartMs = performance.now();
      const continuousBeat =
        ((performance.now() - this.idleStartMs) / 1000) * (this.state.bpm / 60) * 0.5;
      const beatPhase = ((continuousBeat % 1) + 1) % 1;
      const exactBeatIndex =
        Math.floor(continuousBeat) % Math.max(1, this.state.beatsPerMeasure);
      this.pushVisual({
        continuousBeat,
        exactBeatIndex,
        beatPhase,
        newBeat: false,
        audible: 0,
        isPlaying: false,
      });
    }
    this.visualAnimationID = requestAnimationFrame(this.animateVisuals);
  };

  debugClock(): {
    bpm: number;
    isPlaying: boolean;
    startTime: number;
    elapsed: number;
    currentTime: number;
    audible: number;
  } {
    const elapsed = this.state.isPlaying
      ? Math.max(this.audio.audibleTime, this.startTime) - this.startTime
      : 0;
    return {
      bpm: this.state.bpm,
      isPlaying: this.state.isPlaying,
      startTime: this.startTime,
      elapsed: Math.round(elapsed * 1000),
      currentTime: this.audio.currentTime,
      audible: this.audio.audibleTime,
    };
  }

  togglePlay(): void {
    void this.ensureAudio().then(() => {
      this.vibrate(20);
      if (this.state.isPlaying) this.stop();
      else this.play();
    });
  }

  play(): void {
    this.audio.resetClock();
    this.lastTickBeat = -1;
    this.idleStartMs = 0;
    this.setState({ isPlaying: true });
    this.currentBeat = 0;
    this.nextNoteTime = this.audio.currentTime + 0.1;
    this.startTime = this.nextNoteTime;
    this.scheduler();
    this.startVisualLoop();
  }

  stop(): void {
    this.lastTickBeat = -1;
    this.setState({ isPlaying: false });
    if (this.timerID !== null) {
      clearTimeout(this.timerID);
      this.timerID = null;
    }
    // Keep the visual rAF alive so canvas idle clocks keep ticking (parity with web CanvasEngine).
    if (this.visualAnimationID === null) {
      this.animateVisuals();
    }
    this.audio.stopVoice();
    this.pushVisual({ ...IDLE_VISUAL_FRAME, isPlaying: false });
  }

  /** Start the always-on visual clock (idle canvas + beat phase while playing). */
  startVisualLoop(): void {
    if (this.visualAnimationID === null) {
      this.animateVisuals();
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
      for (let i = 1; i < this.tapTimes.length; i++) {
        totalInterval += this.tapTimes[i] - this.tapTimes[i - 1];
      }
      const tappedBPM = Math.round(60000 / (totalInterval / (this.tapTimes.length - 1)));
      if (tappedBPM >= 40 && tappedBPM <= 240) {
        this.setState({ bpm: tappedBPM });
      }
    }
  }

  selectMainVisualizer(visualizer: Exclude<VisualizerType, "canvas">): void {
    this.vibrate(10);
    this.setState({ visualizer });
    this.restartIfPlaying();
  }

  selectCanvasStyle(style: string): void {
    this.vibrate(10);
    this.setState({ visualizer: "canvas", canvasStyle: style });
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
  }

  setGlowOpacity(opacity: number): void {
    this.setState({ glowOpacity: opacity });
  }

  selectTheme(theme: string): void {
    this.vibrate(10);
    this.state.theme = theme;
    this.concreteTheme = this.resolveTheme();
    this.commit();
    void this.saveSettings();
  }

  getActiveTheme(): string {
    return this.concreteTheme;
  }

  private resolveTheme(): string {
    const chosen = this.state.theme;
    if (chosen !== "random") return chosen;
    const candidates = THEMES.filter((t) => t !== this.concreteTheme);
    return candidates[Math.floor(Math.random() * candidates.length)] ?? this.concreteTheme;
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

  resetSettings(): void {
    Alert.alert(
      "Reset Settings",
      "Are you sure you want to reset all settings to default? This will clear saved preferences.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            void (async () => {
              try {
                await AsyncStorage.removeItem(STORAGE_KEY);
              } catch {
                // ignore
              }
              this.stop();
              this.state = { ...DEFAULT_STATE };
              this.concreteTheme = this.resolveTheme();
              this.commit();
            })();
          },
        },
      ],
    );
  }

  private async saveSettings(): Promise<void> {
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
      showStatusBar: this.state.showStatusBar,
    };
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settingsToSave));
    } catch {
      // ignore persistence failures
    }
  }

  private async loadSettings(): Promise<void> {
    try {
      const savedStr = await AsyncStorage.getItem(STORAGE_KEY);
      if (!savedStr) return;
      const saved = JSON.parse(savedStr) as Partial<MetronomeState>;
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
      if (typeof this.state.showStatusBar !== "boolean") this.state.showStatusBar = false;
      if (
        typeof this.state.hapticIntensity !== "number" ||
        this.state.hapticIntensity < 0 ||
        this.state.hapticIntensity > 1
      ) {
        this.state.hapticIntensity = 1;
      }
      this.state.isPlaying = false;

      // One-shot: older builds defaulted status bar ON — force immersive fullscreen once.
      try {
        const immersiveFlag = await AsyncStorage.getItem("metronomaImmersiveV2");
        if (immersiveFlag !== "1") {
          this.state.showStatusBar = false;
          await AsyncStorage.setItem("metronomaImmersiveV2", "1");
          await this.saveSettings();
        }
      } catch {
        this.state.showStatusBar = false;
      }
    } catch (e) {
      console.error("Failed to parse settings, resetting.", e);
      try {
        await AsyncStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  }
}
