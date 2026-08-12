import type { LucideIcon } from "lucide-react";
import {
  AudioLines,
  AudioWaveform,
  Circle,
  CloudRain,
  Flame,
  Heart,
  HeartPulse,
  LoaderPinwheel,
  Orbit,
  PersonStanding,
  RadioTower,
  Sparkles,
  Star,
  Tornado,
  Volleyball,
  WandSparkles,
  Waves,
} from "lucide-react";

/**
 * lucide-react icon set for the 19 canvas rhythm effects.
 * Chosen for a modern precision/mechanical look; self-hosted (no CDN).
 */
export type CanvasStyleKey =
  | "Sine"
  | "Pulse"
  | "Equalizer"
  | "Cardio"
  | "Waves"
  | "March"
  | "Cymatics"
  | "Bounce"
  | "Rain"
  | "Candle"
  | "Bubbles"
  | "Warp"
  | "Orbit"
  | "Burst"
  | "Spiral"
  | "Hearts"
  | "Stars"
  | "Dust"
  | "Ripple";

export const CANVAS_STYLE_ICONS: Record<CanvasStyleKey, LucideIcon> = {
  Sine: AudioWaveform,
  Pulse: RadioTower,
  Equalizer: AudioLines,
  Cardio: HeartPulse,
  Waves: Waves,
  March: PersonStanding,
  Cymatics: AudioWaveform,
  Bounce: Volleyball,
  Rain: CloudRain,
  Candle: Flame,
  Bubbles: Circle,
  Warp: Tornado,
  Orbit: Orbit,
  Burst: Sparkles,
  Spiral: LoaderPinwheel,
  Hearts: Heart,
  Stars: Star,
  Dust: WandSparkles,
  Ripple: Waves,
};
