import type { MetronomeState } from "./types";

function scale(intensity: number, ms: number): number {
  return Math.max(1, Math.round(ms * intensity));
}

/** Stronger base durations ("full power") scaled down by hapticIntensity.
 *  Independent of audio volume — changing accentVolume/regularVolume never touches
 *  haptics. At intensity 1.0 the raw durations fire; at 0.0 no vibration occurs. */
export function vibrate(
  state: MetronomeState,
  pattern: number | number[],
): void {
  if (!state.haptics || typeof navigator === "undefined" || !navigator.vibrate) return;
  const intensity = Math.max(0, Math.min(1, state.hapticIntensity ?? 1));
  if (intensity <= 0) return;
  const scaled =
    typeof pattern === "number"
      ? scale(intensity, pattern)
      : pattern.map((ms) => scale(intensity, ms));
  navigator.vibrate(scaled);
}
