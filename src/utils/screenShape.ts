/**
 * Estimate display corner radius for pulse borders.
 * True RoundedCorner APIs aren't exposed in RN without a native module;
 * aspect-ratio heuristics match modern curved phones vs square/tablet panels well.
 */
export function getScreenCornerRadius(width: number, height: number): number {
  const shortSide = Math.min(width, height);
  const longSide = Math.max(width, height);
  const aspect = longSide / shortSide;

  // Square-ish / tablet / classic 4:3 → sharp corners
  if (aspect < 1.55) return 0;

  // Phablet / older 16:9
  if (aspect < 1.8) return Math.round(shortSide * 0.035);

  // Modern tall phones (≈19.5:9 and up) — pronounced curve
  if (aspect >= 2.05) return Math.round(shortSide * 0.08);
  if (aspect >= 1.95) return Math.round(shortSide * 0.07);
  return Math.round(shortSide * 0.055);
}

export function isCurvedScreen(width: number, height: number): boolean {
  return getScreenCornerRadius(width, height) >= 16;
}
