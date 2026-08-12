import type { MetronomeState } from "./types";

type AudioContextCtor = new () => AudioContext;

/**
 * Browsers without an `outputLatency` attribute (Safari/iOS, older engines)
 * cannot report the device output buffer. Without an estimate, the currentTime
 * fallback below would lead the audio that actually reaches the speaker, so use
 * a conservative output-buffer figure on those platforms.
 */
const UNADVERTISED_OUTPUT_LATENCY = 0.04;

/**
 * Web Audio wrapper — lookahead scheduler friendly.
 * Created lazily inside a user gesture (button click) to satisfy autoplay policies.
 * Mirrors the reference: 8 sound presets incl. drum / bell / tabla / voice count,
 * plus a pre-rendered noise buffer for percussion.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private smoothedLatency = 0;
  private virtualNow = 0;
  private lastWall = 0;
  private synced = false;

  init(): void {
    if (typeof window === "undefined") return;
    const w = window as unknown as {
      AudioContext?: AudioContextCtor;
      webkitAudioContext?: AudioContextCtor;
    };
    const Ctor = w.AudioContext || w.webkitAudioContext;
    if (!Ctor) throw new Error("Web Audio API is not supported in this browser");
    if (!this.ctx) {
      this.ctx = new Ctor();
      const bufferSize = this.ctx.sampleRate * 0.1;
      this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
  }

  get currentTime(): number {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  /**
   * Fallback round-trip latency estimate between the Web Audio clock and what
   * actually reaches the speaker (baseLatency + outputLatency). Only used when
   * the browser can't report an exact output timestamp.
   */
  get latencyEstimate(): number {
    if (!this.ctx) return 0;
    const c = this.ctx as AudioContext & { baseLatency?: number; outputLatency?: number };
    const base = typeof c.baseLatency === "number" ? c.baseLatency : 0;
    const out = typeof c.outputLatency === "number" ? c.outputLatency : 0;
    // Safari/iOS don't expose outputLatency at all; without the estimate below
    // the fallback audible clock would lead the audio at the speaker.
    return base + out + (typeof c.outputLatency === "number" ? 0 : UNADVERTISED_OUTPUT_LATENCY);
  }

  /**
   * Speaker-anchored position on the audio grid, from `getOutputTimestamp`.
   * `contextTime` is the sample currently being rendered at the speaker, and
   * `performanceTime` is its `performance.now()` timestamp, so
   * `contextTime + (now - performanceTime) / 1000` is the smooth, accurate
   * audible position — immune to coarse/stepped `currentTime` updates and to
   * output-latency estimation errors (the two things that push mobile devices
   * off the beat). Returns null when the browser can't give a trustworthy pair.
   */
  private speakerAnchor(wall: number): number | null {
    if (!this.ctx) return null;
    const c = this.ctx as AudioContext & {
      getOutputTimestamp?: () => { contextTime?: number; performanceTime?: number };
    };
    if (typeof c.getOutputTimestamp !== "function") return null;
    try {
      const ts = c.getOutputTimestamp();
      if (!ts) return null;
      const ct = ts.contextTime;
      const pt = ts.performanceTime;
      if (typeof ct !== "number" || typeof pt !== "number") return null;
      if (!(ct > 0) || !(pt > 0)) return null;
      if (Math.abs(wall - pt) > 1000) return null;
      if (ct > this.ctx.currentTime + 0.01) return null;
      return ct + (wall - pt) / 1000;
    } catch {
      return null;
    }
  }

  /**
   * The position on the audio timeline that is currently audible at the
   * speaker, used to drive every visual and haptic. The *target* is the
   * speaker anchor from `getOutputTimestamp` when available (smooth and
   * latency-exact even on mobile); otherwise it falls back to
   * `currentTime - latency`. The virtual clock advances on the wall clock
   * (`performance.now()`, full display rate) and is pulled onto that target,
   * so the pendulum and stage keep moving smoothly even where the browser's
   * audio clock only updates in coarse, irregular steps. The lock is bounded:
   * the virtual clock may lead the target by at most `0.3s` (a genuinely
   * stalled audio clock can't run the visuals away), never jumps backwards,
   * and snaps forward only when the audio grid has run well ahead (start /
   * resume). `resetClock()` restarts the phase lock at the start of each play.
   */
  get audibleTime(): number {
    if (!this.ctx) return 0;
    const wall = performance.now();
    const anchor = this.speakerAnchor(wall);
    const target =
      anchor !== null ? anchor : this.ctx.currentTime - this.calibrateLatency();

    if (!this.synced) {
      this.synced = true;
      this.virtualNow = target;
      this.lastWall = wall;
      return this.virtualNow;
    }

    let dt = (wall - this.lastWall) / 1000;
    this.lastWall = wall;
    if (!(dt > 0)) dt = 0;
    // rAF stall / tab-sleep guard: don't let a huge wall gap rocket the clock;
    // the large-error re-sync below will catch up on the audio grid instead.
    if (dt > 0.1) dt = 0.1;

    this.virtualNow += dt;

    const err = target - this.virtualNow;
    if (this.virtualNow - target > 0.3) {
      // Genuine audio stall: cap the lead instead of freezing the swing.
      this.virtualNow = target + 0.3;
    } else if (err > 0.25) {
      // Audio grid has run well ahead (start / resume): snap forward.
      this.virtualNow = target;
    } else if (err !== 0) {
      // Phase-lock back onto the audio grid; fast enough to re-align between
      // coarse clock steps, gentle enough to ignore per-step measurement noise.
      this.virtualNow += err * 0.15;
    }
    return this.virtualNow;
  }

  /**
   * Total latency between the render head (`currentTime`) and the speaker.
   * `contextTime` (when the engine exposes it) reports the speaker position
   * exactly, so `currentTime - contextTime` is the true total latency; it is
   * followed with a slow EMA so short glitches can't wiggle the visible clock.
   * On engines without a working output timestamp, falls back to
   * `latencyEstimate` (baseLatency + outputLatency + mobile estimate).
   */
  private calibrateLatency(): number {
    if (!this.ctx) return 0;
    const c = this.ctx as AudioContext & {
      baseLatency?: number;
      outputLatency?: number;
      getOutputTimestamp?: () => { contextTime?: number; performanceTime?: number };
    };
    const base = typeof c.baseLatency === "number" ? c.baseLatency : 0;
    const out = typeof c.outputLatency === "number" ? c.outputLatency : 0;
    // Anything below base + (output or the mobile estimate) can't be a real
    // round-trip latency; unreliable timestamps (Safari/iOS) tend to report
    // near-zero values, so reject them rather than locking a wrong offset in.
    const min = base + (typeof c.outputLatency === "number" ? out : UNADVERTISED_OUTPUT_LATENCY);
    if (typeof c.getOutputTimestamp === "function") {
      try {
        const ts = c.getOutputTimestamp();
        if (ts && typeof ts.contextTime === "number" && ts.contextTime > 0) {
          const measured = this.ctx.currentTime - ts.contextTime;
          if (measured > 0 && measured < 1 && measured >= min - 0.005) {
            this.smoothedLatency =
              this.smoothedLatency > 0 ? this.smoothedLatency * 0.9 + measured * 0.1 : measured;
            return this.smoothedLatency;
          }
        }
      } catch {
        // fall through to the estimate below
      }
    }
    return this.smoothedLatency > 0 ? this.smoothedLatency : this.latencyEstimate;
  }

  /**
   * Restart the phase lock so a fresh play() session adopts the audio position
   * cleanly. The calibrated latency is intentionally kept so restarts are
   * immediately in sync.
   */
  resetClock(): void {
    this.synced = false;
    this.virtualNow = 0;
    this.lastWall = 0;
  }

  /**
   * Diagnostic snapshot of the whole audible-clock pipeline, used by the
   * hidden `?dbg=1` overlay to debug A/V sync on real devices.
   */
  debugSnapshot(): {
    currentTime: number;
    contextTime: number;
    latency: number;
    audible: number;
    phaseErrMs: number;
  } {
    let contextTime = 0;
    const c = this.ctx as AudioContext & {
      getOutputTimestamp?: () => { contextTime?: number; performanceTime?: number };
    };
    if (c && typeof c.getOutputTimestamp === "function") {
      try {
        const ts = c.getOutputTimestamp();
        if (ts && typeof ts.contextTime === "number" && ts.contextTime > 0) {
          contextTime = ts.contextTime;
        }
      } catch {
        // ignore, just report 0
      }
    }
    const raw = this.ctx ? this.ctx.currentTime : 0;
    const latency = this.calibrateLatency();
    return {
      currentTime: raw,
      contextTime,
      latency,
      audible: this.audibleTime,
      phaseErrMs: Math.round((raw - latency - this.virtualNow) * 1000),
    };
  }

  playClick(state: MetronomeState, time: number, isAccent: boolean, beatNumber: number): void {
    if (!this.ctx) return;

    if (state.sound === "voice") {
      const delay = Math.max(0, (time - this.ctx.currentTime) * 1000);
      setTimeout(() => {
        if ("speechSynthesis" in window) {
          const utterance = new SpeechSynthesisUtterance(String(beatNumber + 1));
          utterance.rate = 1.5;
          utterance.pitch = isAccent ? 1.2 : 1.0;
          window.speechSynthesis.speak(utterance);
        }
      }, delay);
      return;
    }

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    if (state.sound === "digital") {
      osc.type = "square";
      osc.frequency.value = isAccent ? 1760 : 1318;
      const vol = isAccent ? state.accentVolume : state.regularVolume;
      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
      osc.start(time);
      osc.stop(time + 0.03);
      return;
    } else if (state.sound === "wood") {
      osc.type = "sine";
      osc.frequency.value = isAccent ? 880 : 660;
      const vol = isAccent ? state.accentVolume : state.regularVolume;
      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
      osc.start(time);
      osc.stop(time + 0.03);
      return;
    } else if (state.sound === "clave") {
      osc.type = "triangle";
      osc.frequency.value = isAccent ? 2500 : 2000;
      const vol = isAccent ? state.accentVolume : state.regularVolume;
      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
      osc.start(time);
      osc.stop(time + 0.03);
      return;
    } else if (state.sound === "drum") {
      if (isAccent) {
        osc.frequency.setValueAtTime(150, time);
        osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.1);
        gain.gain.setValueAtTime(1, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);
        osc.start(time);
        osc.stop(time + 0.1);
        return;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = 1000;
      gain.gain.setValueAtTime(0.5, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);
      noise.connect(filter);
      filter.connect(gain);
      noise.start(time);
      noise.stop(time + 0.05);
      return;
    } else if (state.sound === "bell") {
      const osc2 = this.ctx.createOscillator();
      osc.frequency.value = isAccent ? 800 : 1000;
      osc2.frequency.value = isAccent ? 1200 : 1500;
      osc.type = "sine";
      osc2.type = "sine";
      gain.gain.setValueAtTime(0.5, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.5);
      osc.connect(gain);
      osc2.connect(gain);
      osc.start(time);
      osc2.start(time);
      osc.stop(time + 0.5);
      osc2.stop(time + 0.5);
      return;
    } else if (state.sound === "tabla") {
      if (isAccent) {
        osc.frequency.setValueAtTime(100, time);
        osc.frequency.exponentialRampToValueAtTime(30, time + 0.1);
        gain.gain.setValueAtTime(1, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);
        osc.start(time);
        osc.stop(time + 0.15);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 2000;
      gain.gain.setValueAtTime(0.8, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.03);
      noise.connect(filter);
      filter.connect(gain);
      noise.start(time);
      noise.stop(time + 0.03);
      return;
    } else {
      osc.type = "triangle";
      osc.frequency.value = isAccent ? 1500 : 1000;
      const vol = isAccent ? state.accentVolume : state.regularVolume;
      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
      osc.start(time);
      osc.stop(time + 0.03);
      return;
    }
  }
}
