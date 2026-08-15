import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useMemo, useState } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import type { MetronomeEngine, MetronomeState } from "@/engine";
import { getTokens } from "@/theme/useTheme";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
}

const MATRIX_SIZE = 80;
const MATRIX_GAP = 6;
const MATRIX_COLS = 4;
/** Cell size so 4 columns + 3 gaps fit exactly in 80px (web CSS grid). */
const MATRIX_CELL = (MATRIX_SIZE - MATRIX_GAP * (MATRIX_COLS - 1)) / MATRIX_COLS;

/** Web: `clamp(80px, 16dvh, 120px)`. */
function orbSize() {
  const vh = Dimensions.get("window").height;
  return Math.min(120, Math.max(80, vh * 0.16));
}

/**
 * LED visualizer — orb + bars, or 4×4 matrix (web `.l-style-matrix`).
 */
export default function LedVisualizer({ ui, engine }: Props) {
  const t = getTokens(ui.activeTheme);
  const [tick, setTick] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const [orbPx, setOrbPx] = useState(orbSize);
  const isMatrix = ui.ledStyle === "matrix";
  const beats = Math.max(1, ui.beatsPerMeasure);
  const barCount = isMatrix ? 16 : beats;
  const barsPerBeat = isMatrix ? barCount / beats : 1;
  /** Web: first `barCount/beats` cells permanently carry `.accent`. */
  const accentCount = ui.accent ? (isMatrix ? barsPerBeat : 1) : 0;

  const bars = useMemo(
    () => Array.from({ length: barCount }, (_, i) => i),
    [barCount],
  );

  useEffect(() => {
    const sync = () => setOrbPx(orbSize());
    const sub = Dimensions.addEventListener("change", sync);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    return engine.subscribeVisual((frame) => {
      if (!frame.isPlaying) {
        setTick(false);
        setActiveBeat(0);
        return;
      }
      setActiveBeat(frame.exactBeatIndex);
      if (frame.newBeat) setTick(true);
      else if (frame.beatPhase > 0.1) setTick(false);
    });
  }, [engine]);

  const barActive = (i: number) => {
    if (!ui.isPlaying) return false;
    if (isMatrix) {
      // Web: i >= exactBeatIndex * barsPerBeat && i < (exactBeatIndex + 1) * barsPerBeat
      return i >= activeBeat * barsPerBeat && i < (activeBeat + 1) * barsPerBeat;
    }
    return i === activeBeat;
  };

  return (
    <View style={styles.root} key={ui.ledStyle}>
      {/* Orb hidden in matrix via CSS `.l-style-matrix .led-orb { display: none }` */}
      {!isMatrix && (
        <View
          style={[
            styles.orbShell,
            {
              width: orbPx,
              height: orbPx,
              borderRadius: orbPx / 2,
              borderColor: t.borderColor,
              shadowColor: tick ? t.metalBase : "transparent",
              shadowOpacity: tick ? 1 : 0,
              shadowRadius: tick ? 25 : 0,
              elevation: tick ? 12 : 0,
            },
          ]}
        >
          <LinearGradient
            colors={
              tick ? [t.metalLight, t.metalBase] : [t.metalDark, t.housingShadow]
            }
            start={{ x: 0.3, y: 0.3 }}
            end={{ x: 1, y: 1 }}
            style={styles.fill}
          />
          {tick && (
            <LinearGradient
              colors={["rgba(255,255,255,0.35)", "transparent"]}
              start={{ x: 0.25, y: 0.2 }}
              end={{ x: 0.7, y: 0.75 }}
              style={styles.fill}
              pointerEvents="none"
            />
          )}
        </View>
      )}

      <View style={isMatrix ? styles.matrix : styles.bars}>
        {bars.map((i) => {
          const active = barActive(i);
          // Web: `.led-bar.accent.active` — accent class on i < accentCount
          const accent = active && i < accentCount;
          return (
            <View
              key={i}
              style={[
                isMatrix ? styles.matrixCell : styles.bar,
                {
                  backgroundColor: active
                    ? accent
                      ? t.signalColor
                      : t.metalBase
                    : t.housingShadow,
                  // Matrix keeps 16px; orb mode grows 40 → 50 when active
                  height: isMatrix ? MATRIX_CELL : active ? 50 : 40,
                  shadowColor: active
                    ? accent
                      ? t.signalColor
                      : t.metalBase
                    : "transparent",
                  shadowOpacity: active ? 0.9 : 0,
                  shadowRadius: active ? 8 : 0,
                },
              ]}
            />
          );
        })}
      </View>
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
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  orbShell: {
    borderWidth: 4,
    marginBottom: 20,
    overflow: "hidden",
  },
  fill: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  bars: {
    flexDirection: "row",
    flexWrap: "nowrap",
    gap: 12,
    justifyContent: "center",
    maxWidth: "100%",
  },
  /** Web: `grid-template-columns: repeat(4, 1fr); gap: 6px; width: 80px` */
  matrix: {
    width: MATRIX_SIZE,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: MATRIX_GAP,
  },
  bar: {
    width: 12,
    borderRadius: 6,
    flexShrink: 0,
  },
  matrixCell: {
    width: MATRIX_CELL,
    borderRadius: 2,
  },
});
