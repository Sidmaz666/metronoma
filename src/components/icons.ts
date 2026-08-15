import type { LucideIcon } from "lucide-react-native";
import {
  AudioLines,
  AudioWaveform,
  Circle,
  Clock,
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
} from "lucide-react-native";

/** Matches `_reference/web/components/metronome/icons.ts` + DialOptions. */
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

export const MAIN_VIS_ICONS = {
  pendulum: Waves,
  chrono: Clock,
  led: Circle,
} as const;
