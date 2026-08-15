import { getScreenCornerRadius, isCurvedScreen } from "../screenShape";

describe("screenShape", () => {
  it("treats square-ish panels as sharp", () => {
    expect(getScreenCornerRadius(1024, 768)).toBe(0);
    expect(isCurvedScreen(1024, 768)).toBe(false);
  });

  it("gives modern tall phones a curved radius", () => {
    const r = getScreenCornerRadius(1080, 2400);
    expect(r).toBeGreaterThanOrEqual(16);
    expect(isCurvedScreen(1080, 2400)).toBe(true);
  });
});
