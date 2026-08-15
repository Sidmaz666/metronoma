/** RN-friendly canvas frame (mirrors web CanvasFrame without DOM/state blob). */
export interface CanvasFrame {
  w: number;
  h: number;
  cx: number;
  cy: number;
  continuousBeat: number;
  beatPhase: number;
  accentPulse: number;
  isAccentBeat: boolean;
  signalColor: string;
  baseColor: string;
  metalDark: string;
  beatsPerMeasure: number;
  accent: boolean;
  /** Floor continuousBeat % beatsPerMeasure — used by Orbit. */
  beatNum: number;
  /** BPM for shooting-star timing parity. */
  bpm: number;
  isPlaying: boolean;
}

export const MATH_STYLES = [
  "Sine",
  "Pulse",
  "Equalizer",
  "Cardio",
  "Waves",
  "March",
  "Cymatics",
  "Bounce",
] as const;

export const PARTICLE_STYLES = [
  "Rain",
  "Candle",
  "Bubbles",
  "Warp",
  "Orbit",
  "Burst",
  "Spiral",
  "Hearts",
  "Stars",
  "Dust",
  "Ripple",
] as const;

export type MathStyle = (typeof MATH_STYLES)[number];
export type ParticleStyle = (typeof PARTICLE_STYLES)[number];

export function isMathStyle(style: string): style is MathStyle {
  return (MATH_STYLES as readonly string[]).includes(style);
}

export function isParticleStyle(style: string): style is ParticleStyle {
  return (PARTICLE_STYLES as readonly string[]).includes(style);
}

/** Expand #rgb → #rrggbb. */
export function expandHex(hex: string): string {
  return hex.startsWith("#") && hex.length === 4
    ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
    : hex;
}

/** Append 2-digit hex alpha (00–ff) to #rgb / #rrggbb. */
export function hexWithAlpha(hex: string, alpha: string): string {
  return expandHex(hex) + alpha;
}

/** Deterministic 0–1 hash for particle/jitter parity without Math.random. */
export function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}
