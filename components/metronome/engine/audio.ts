import type { MetronomeState } from "./types";

type AudioContextCtor = new () => AudioContext;

/**
 * Web Audio wrapper — lookahead scheduler friendly.
 * Created lazily inside a user gesture (button click) to satisfy autoplay policies.
 * Mirrors the reference: 8 sound presets incl. drum / bell / tabla / voice count,
 * plus a pre-rendered noise buffer for percussion.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;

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
    } else if (state.sound === "wood") {
      osc.type = "sine";
      osc.frequency.value = isAccent ? 880 : 660;
    } else if (state.sound === "clave") {
      osc.type = "triangle";
      osc.frequency.value = isAccent ? 2500 : 2000;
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
