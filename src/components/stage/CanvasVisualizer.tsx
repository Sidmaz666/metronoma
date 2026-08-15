import { Canvas, Rect } from "@shopify/react-native-skia";
import { useEffect, useState, type ReactNode } from "react";
import { LayoutChangeEvent, StyleSheet, View } from "react-native";
import { renderMathEffect } from "@/engine/canvas/mathEffects";
import { renderParticleEffect } from "@/engine/canvas/particleEffects";
import type { CanvasFrame } from "@/engine/canvas/types";
import type { MetronomeEngine, MetronomeState, VisualFrame } from "@/engine";
import { getTokens } from "@/theme/useTheme";

const ABSOLUTE_FILL = {
  position: "absolute" as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
};

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
}

function useVisualFrame(engine: MetronomeEngine): VisualFrame {
  const [frame, setFrame] = useState(engine.getVisualFrame());
  useEffect(() => engine.subscribeVisual(setFrame), [engine]);
  return frame;
}

function buildCanvasFrame(
  ui: MetronomeState,
  visual: VisualFrame,
  w: number,
  h: number,
): CanvasFrame {
  const t = getTokens(ui.activeTheme);
  // Engine pushes idle continuousBeat (½-speed) when stopped — matches web CanvasEngine.
  const continuousBeat = visual.continuousBeat;
  const beatPhase = ((continuousBeat % 1) + 1) % 1;
  const beatNum =
    Math.floor(continuousBeat) % Math.max(1, ui.beatsPerMeasure);
  const isAccentBeat = beatNum === 0 && ui.accent;
  const accentPulse = Math.max(0, 1 - beatPhase * 4);

  return {
    w,
    h,
    cx: w / 2,
    cy: h / 2,
    continuousBeat,
    beatPhase,
    accentPulse,
    isAccentBeat,
    signalColor: t.signalColor,
    baseColor: t.metalBase,
    metalDark: t.metalDark,
    beatsPerMeasure: ui.beatsPerMeasure,
    accent: ui.accent,
    beatNum,
    bpm: ui.bpm,
    isPlaying: visual.isPlaying,
  };
}

function renderCanvasStyle(style: string, frame: CanvasFrame): ReactNode {
  switch (style) {
    case "Sine":
      return renderMathEffect("Sine", frame);
    case "Pulse":
      return renderMathEffect("Pulse", frame);
    case "Equalizer":
      return renderMathEffect("Equalizer", frame);
    case "Cardio":
      return renderMathEffect("Cardio", frame);
    case "Waves":
      return renderMathEffect("Waves", frame);
    case "March":
      return renderMathEffect("March", frame);
    case "Cymatics":
      return renderMathEffect("Cymatics", frame);
    case "Bounce":
      return renderMathEffect("Bounce", frame);
    case "Rain":
      return renderParticleEffect("Rain", frame);
    case "Candle":
      return renderParticleEffect("Candle", frame);
    case "Bubbles":
      return renderParticleEffect("Bubbles", frame);
    case "Warp":
      return renderParticleEffect("Warp", frame);
    case "Orbit":
      return renderParticleEffect("Orbit", frame);
    case "Burst":
      return renderParticleEffect("Burst", frame);
    case "Spiral":
      return renderParticleEffect("Spiral", frame);
    case "Hearts":
      return renderParticleEffect("Hearts", frame);
    case "Stars":
      return renderParticleEffect("Stars", frame);
    case "Dust":
      return renderParticleEffect("Dust", frame);
    case "Ripple":
      return renderParticleEffect("Ripple", frame);
    default:
      // Last resort for unknown style strings outside CANVAS_STYLES.
      return renderMathEffect("Sine", frame);
  }
}

export default function CanvasVisualizer({ ui, engine }: Props) {
  const visual = useVisualFrame(engine);
  const [size, setSize] = useState({ w: 300, h: 300 });
  const { w, h } = size;

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setSize({ w: width, h: height });
  };

  // Recomputed every visual tick (incl. idle) so performance.now() idle clock advances.
  const frame = buildCanvasFrame(ui, visual, w, h);

  return (
    <View style={styles.root} onLayout={onLayout}>
      <Canvas style={ABSOLUTE_FILL}>
        <Rect x={0} y={0} width={w} height={h} color="transparent" />
        {renderCanvasStyle(ui.canvasStyle, frame)}
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
