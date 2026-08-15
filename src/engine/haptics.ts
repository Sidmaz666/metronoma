import * as Haptics from "expo-haptics";
import type { MetronomeState } from "./types";

function scale(intensity: number, ms: number): number {
  return Math.max(1, Math.round(ms * intensity));
}

function impactStyle(intensity: number, ms: number): Haptics.ImpactFeedbackStyle {
  const effective = intensity * Math.min(1, ms / 80);
  if (effective >= 0.7) return Haptics.ImpactFeedbackStyle.Heavy;
  if (effective >= 0.35) return Haptics.ImpactFeedbackStyle.Medium;
  return Haptics.ImpactFeedbackStyle.Light;
}

/**
 * Stronger base durations ("full power") scaled by hapticIntensity, then mapped
 * to expo-haptics ImpactFeedbackStyle (Heavy / Medium / Light).
 */
export function vibrate(state: MetronomeState, pattern: number | number[]): void {
  if (!state.haptics) return;
  const intensity = Math.max(0, Math.min(1, state.hapticIntensity ?? 1));
  if (intensity <= 0) return;

  const durations = typeof pattern === "number" ? [pattern] : pattern;
  const scaled = durations.map((ms) => scale(intensity, ms));
  const maxMs = Math.max(...scaled);
  const style = impactStyle(intensity, maxMs);

  void Haptics.impactAsync(style).catch(() => {
    // Haptics unavailable on some emulators / platforms.
  });
}
