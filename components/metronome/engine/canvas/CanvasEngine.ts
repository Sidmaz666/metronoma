import type { MetronomeState } from "../types";
import type { CanvasFrame, Particle } from "./types";
import {
  drawParticles,
  renderHeartFrame,
  renderOrbit,
  renderSpiral,
  spawnIdle,
  spawnPlaying,
} from "./particles";
import { isMathStyle, renderCandle, renderMath } from "./effects";

export interface CanvasDeps {
  getState: () => MetronomeState;
  getAudibleTime: () => number;
  getStartTime: () => number;
}

/**
 * Canvas 2D engine driving all 19 rhythm effects.
 * Mirrors the reference implementation (resize, lookahead-driven times, particles).
 */
export class CanvasEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private stage: HTMLElement | null = null;
  private dpr = 1;
  private particles: Particle[] = [];
  private animationID: number | null = null;
  private active = false;
  private idleStartTime = 0;
  private burstSpawned: { value: boolean } = { value: false };

  private getState: () => MetronomeState;
  private getAudibleTime: () => number;
  private getStartTime: () => number;

  constructor(deps: CanvasDeps) {
    this.getState = deps.getState;
    this.getAudibleTime = deps.getAudibleTime;
    this.getStartTime = deps.getStartTime;
  }

  attach(canvas: HTMLCanvasElement, stage: HTMLElement): void {
    this.canvas = canvas;
    this.stage = stage;
    this.ctx = canvas.getContext("2d");
    this.dpr = window.devicePixelRatio || 1;
    this.resize();
  }

  resize(): void {
    if (!this.canvas || !this.stage || !this.ctx) return;
    const rect = this.stage.getBoundingClientRect();
    this.canvas.width = Math.max(1, rect.width * this.dpr);
    this.canvas.height = Math.max(1, rect.height * this.dpr);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(this.dpr, this.dpr);
  }

  getCssVar(name: string): string {
    return getComputedStyle(document.body).getPropertyValue(name).trim();
  }

  start(): void {
    if (!this.active) {
      this.active = true;
      this.idleStartTime = performance.now();
      this.particles = [];
      this.animate();
    }
  }

  stop(): void {
    this.active = false;
    if (this.animationID !== null) cancelAnimationFrame(this.animationID);
    this.particles = [];
    if (this.canvas && this.ctx) {
      const w = this.canvas.width / this.dpr;
      const h = this.canvas.height / this.dpr;
      this.ctx.clearRect(0, 0, w, h);
    }
  }

  private buildFrame(): CanvasFrame | null {
    if (!this.canvas || !this.ctx) return null;
    const state = this.getState();
    const w = this.canvas.width / this.dpr;
    const h = this.canvas.height / this.dpr;

    let continuousBeat = 0;
    if (state.isPlaying) {
      const now = Math.max(
        this.getAudibleTime(),
        this.getStartTime()
      );
      const elapsed = now - this.getStartTime();
      const beatDuration = 60.0 / state.bpm;
      continuousBeat = elapsed / beatDuration;
    } else {
      continuousBeat = ((performance.now() - this.idleStartTime) / 1000) * (state.bpm / 60) * 0.5;
    }

    const beatPhase = continuousBeat % 1;
    const beatNum = Math.floor(continuousBeat) % state.beatsPerMeasure;
    const isAccentBeat = beatNum === 0 && state.accent;
    const accentPulse = Math.max(0, 1 - beatPhase * 4);

    return {
      state,
      w,
      h,
      cx: w / 2,
      cy: h / 2,
      baseColor: this.getCssVar("--metal-base"),
      signalColor: this.getCssVar("--signal-color"),
      metalDark: this.getCssVar("--metal-dark"),
      continuousBeat,
      beatPhase,
      beatNum,
      isAccentBeat,
      accentPulse,
    };
  }

  private animate = (): void => {
    if (!this.active) return;
    const frame = this.buildFrame();
    if (!frame || !this.ctx) {
      this.animationID = requestAnimationFrame(this.animate);
      return;
    }
    const { state, w, h } = frame;

    this.ctx.clearRect(0, 0, w, h);

    if (isMathStyle(state.canvasStyle)) {
      renderMath(this.ctx, frame);
    } else if (state.canvasStyle === "Candle") {
      renderCandle(this.ctx, frame, this.particles);
    } else {
      spawnIdle(frame, this.particles);
      spawnPlaying(frame, this.particles, this.burstSpawned);
      if (state.canvasStyle === "Hearts") renderHeartFrame(this.ctx, frame);
      if (state.canvasStyle === "Spiral") renderSpiral(this.ctx, frame);
      drawParticles(this.ctx, frame, this.particles);
      if (state.canvasStyle === "Orbit") renderOrbit(this.ctx, frame);
    }

    this.animationID = requestAnimationFrame(this.animate);
  };
}
