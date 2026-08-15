import {
  CANVAS_STYLES,
  DEFAULT_STATE,
  MAIN_SIGNATURES,
  MORE_SIGNATURES,
  THEMES,
} from "../types";

describe("types inventory", () => {
  it("keeps DEFAULT_STATE defaults", () => {
    expect(DEFAULT_STATE.bpm).toBe(120);
    expect(DEFAULT_STATE.sound).toBe("analog");
    expect(DEFAULT_STATE.visualizer).toBe("pendulum");
    expect(DEFAULT_STATE.canvasStyle).toBe("Sine");
    expect(DEFAULT_STATE.theme).toBe("random");
    expect(DEFAULT_STATE.activeTheme).toBe("walnut");
    expect(DEFAULT_STATE.accentVolume).toBe(0.8);
    expect(DEFAULT_STATE.regularVolume).toBe(0.5);
    expect(DEFAULT_STATE.swingAngle).toBe(35);
  });

  it("has 15 themes and 19 canvas styles", () => {
    expect(THEMES).toHaveLength(15);
    expect(CANVAS_STYLES).toHaveLength(19);
    expect(CANVAS_STYLES[0]).toBe("Sine");
    expect(CANVAS_STYLES[CANVAS_STYLES.length - 1]).toBe("Ripple");
  });

  it("includes main and more time signatures", () => {
    expect(MAIN_SIGNATURES.map((s) => s.text)).toEqual(["2/4", "3/4", "4/4", "6/8"]);
    expect(MORE_SIGNATURES.length).toBe(10);
  });
});
