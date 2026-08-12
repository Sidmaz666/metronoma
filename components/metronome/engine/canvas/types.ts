import type { MetronomeState } from "../types";

export interface Particle {
  x: number;
  y: number;
  r?: number;
  vx?: number;
  vy?: number;
  color: string;
  life: number;
  style: string;
  size?: number;
  speed?: number;
  sway?: number;
  rot?: number;
  vrot?: number;
  angle?: number;
  len?: number;
  twinkle?: number;
  depth?: number;
}

export interface CanvasFrame {
  state: MetronomeState;
  w: number;
  h: number;
  cx: number;
  cy: number;
  baseColor: string;
  signalColor: string;
  metalDark: string;
  continuousBeat: number;
  beatPhase: number;
  beatNum: number;
  isAccentBeat: boolean;
  accentPulse: number;
}