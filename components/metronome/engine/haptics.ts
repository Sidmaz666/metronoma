import type { MetronomeState } from "./types";

export function vibrate(
  state: MetronomeState,
  pattern: number | number[],
): void {
  if (state.haptics && typeof navigator !== "undefined" && navigator.vibrate) {
    navigator.vibrate(pattern);
  }
}