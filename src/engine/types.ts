export type SoundPreset = "analog" | "digital" | "wood" | "clave" | "drum" | "bell" | "tabla" | "voice";
export type VisualizerType = "pendulum" | "chrono" | "led" | "canvas";
export type AmbientMode = "pulse" | "rgb" | "static" | "off";
export type PendulumStyle = "classic" | "neon" | "baton" | "fork" | "bell";
export type ChronoStyle = "classic" | "minimal" | "radar";
export type LedStyle = "orb" | "matrix";

export interface MetronomeState {
  bpm: number;
  beatsPerMeasure: number;
  timeSigText: string;
  isPlaying: boolean;
  sound: SoundPreset;
  accentVolume: number;
  regularVolume: number;
  accent: boolean;
  motion: boolean;
  haptics: boolean;
  hapticIntensity: number;
  swingAngle: number;
  visualizer: VisualizerType;
  pendulumStyle: PendulumStyle;
  chronoStyle: ChronoStyle;
  ledStyle: LedStyle;
  canvasStyle: string;
  ambientMode: AmbientMode;
  glowOpacity: number;
  ambientColor: string;
  theme: string;
  moreActive: boolean;
  activeTheme: string;
  /** System status bar icons; default off (immersive fullscreen). Safe-area padding always kept. */
  showStatusBar: boolean;
}

export const DEFAULT_STATE: MetronomeState = {
  bpm: 120,
  beatsPerMeasure: 4,
  timeSigText: "4/4",
  isPlaying: false,
  sound: "analog",
  accentVolume: 0.8,
  regularVolume: 0.5,
  accent: true,
  motion: true,
  haptics: true,
  hapticIntensity: 1,
  swingAngle: 35,
  visualizer: "pendulum",
  pendulumStyle: "classic",
  chronoStyle: "classic",
  ledStyle: "orb",
  canvasStyle: "Sine",
  ambientMode: "pulse",
  glowOpacity: 0.5,
  ambientColor: "#cd7f32",
  theme: "random",
  moreActive: false,
  activeTheme: "walnut",
  showStatusBar: false,
};

export type TimeSignature = { beats: number; text: string };

export const MAIN_SIGNATURES: TimeSignature[] = [
  { beats: 2, text: "2/4" },
  { beats: 3, text: "3/4" },
  { beats: 4, text: "4/4" },
  { beats: 6, text: "6/8" },
];

export const MORE_SIGNATURES: TimeSignature[] = [
  { beats: 1, text: "1/4" },
  { beats: 2, text: "2/2" },
  { beats: 3, text: "3/8" },
  { beats: 5, text: "5/4" },
  { beats: 5, text: "5/8" },
  { beats: 7, text: "7/8" },
  { beats: 7, text: "7/4" },
  { beats: 9, text: "9/8" },
  { beats: 11, text: "11/8" },
  { beats: 12, text: "12/8" },
];

export const CANVAS_STYLES = [
  "Sine",
  "Pulse",
  "Equalizer",
  "Cardio",
  "Waves",
  "March",
  "Cymatics",
  "Bounce",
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
];

export const THEMES = [
  "walnut",
  "cyberpunk",
  "bubblegum",
  "blueprint",
  "obsidian",
  "carbon",
  "aurora",
  "terracotta",
  "mint",
  "metal",
  "rust",
  "galaxy",
  "bunker",
  "synth",
  "retro",
];

/** Visual beat clock frame pushed to Reanimated / Skia consumers. */
export interface VisualFrame {
  continuousBeat: number;
  exactBeatIndex: number;
  beatPhase: number;
  newBeat: boolean;
  audible: number;
  isPlaying: boolean;
}

export const IDLE_VISUAL_FRAME: VisualFrame = {
  continuousBeat: 0,
  exactBeatIndex: 0,
  beatPhase: 0,
  newBeat: false,
  audible: 0,
  isPlaying: false,
};
