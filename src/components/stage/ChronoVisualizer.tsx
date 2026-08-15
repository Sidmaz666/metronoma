import {
  Canvas,
  Circle,
  Group,
  SweepGradient,
  vec,
} from "@shopify/react-native-skia";
import { useEffect, useState } from "react";
import {
  Dimensions,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import type { MetronomeEngine, MetronomeState } from "@/engine";
import { getTokens } from "@/theme/useTheme";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
}

/** Web CSS: `min(50dvh, 70vw, 200px)`. */
function faceOuterSize() {
  const { width: vw, height: vh } = Dimensions.get("window");
  return Math.min(vh * 0.5, vw * 0.7, 200);
}

function withAlpha(hex: string, a: string) {
  const h = hex.replace("#", "");
  return h.length >= 6 ? `#${h.slice(0, 6)}${a}` : hex;
}

/**
 * Chronograph — 1:1 structure with web `.vis-chrono` / `.chrono-face`:
 * marker wraps rotate around center; hand container rotates with continuousBeat.
 */
export default function ChronoVisualizer({ ui, engine }: Props) {
  const t = getTokens(ui.activeTheme);
  const rotation = useSharedValue(0);
  const [activeBeat, setActiveBeat] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [outer, setOuter] = useState(faceOuterSize);
  /** Inner content box (inside the 8px metal ring). */
  const [inner, setInner] = useState(Math.max(1, faceOuterSize() - 16));

  const beats = Math.max(1, ui.beatsPerMeasure);
  const showMarkers = ui.chronoStyle !== "minimal";
  const radar = ui.chronoStyle === "radar";
  const borderColor = ui.chronoStyle === "minimal" ? t.metalShadow : t.metalDark;

  useEffect(() => {
    const onDim = () => {
      const o = faceOuterSize();
      setOuter(o);
      setInner(Math.max(1, o - 16));
    };
    const sub = Dimensions.addEventListener("change", onDim);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    return engine.subscribeVisual((frame) => {
      setPlaying(frame.isPlaying);
      if (!frame.isPlaying) {
        setActiveBeat(-1);
        return;
      }
      // Web: rotate((continuousBeat / beatsPerMeasure) * 360deg)
      rotation.value = (frame.continuousBeat / beats) * 360;
      setActiveBeat(frame.exactBeatIndex);
    });
  }, [beats, engine, rotation]);

  const handAnim = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const onInnerLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    const s = Math.min(width, height);
    if (s > 0) setInner(s);
  };

  const markers = Array.from({ length: beats }, (_, i) => i);
  const half = inner / 2;

  return (
    <View style={styles.root} key={ui.chronoStyle}>
      <View
        style={[
          styles.face,
          {
            width: outer,
            height: outer,
            borderRadius: outer / 2,
            borderColor,
            // Extra ring like web `0 0 0 2px var(--metal-shadow)`
            shadowColor: t.metalShadow,
          },
        ]}
      >
        {/* Inner content — RN border-box: children lay out inside the 8px ring */}
        <View style={styles.inner} onLayout={onInnerLayout}>
          <LinearGradient
            colors={[t.housingShadow, t.housingDark]}
            style={styles.fill}
          />

          {/* Markers — web `.marker-wrap` + `.chrono-beat-marker` */}
          {showMarkers &&
            markers.map((i) => {
              const active = playing && i === activeBeat;
              const isAccent = ui.accent && i === 0;
              const bg = active
                ? isAccent
                  ? t.signalColor
                  : t.metalBase
                : t.metalShadow;
              return (
                <View
                  key={i}
                  style={[
                    styles.fill,
                    { transform: [{ rotate: `${(i / beats) * 360}deg` }] },
                  ]}
                  pointerEvents="none"
                >
                  <View
                    style={[
                      styles.marker,
                      {
                        backgroundColor: bg,
                        borderColor: t.housingShadow,
                        shadowColor: active
                          ? isAccent
                            ? t.signalColor
                            : t.metalBase
                          : "transparent",
                        shadowOpacity: active ? 1 : 0,
                        shadowRadius: active ? 10 : 0,
                      },
                    ]}
                  />
                </View>
              );
            })}

          {/* Hand container — web `#chronoHandContainer` */}
          <Animated.View
            style={[styles.fill, styles.handLayer, handAnim]}
            pointerEvents="none"
          >
            {radar ? (
              <Canvas style={styles.fill}>
                {/* CSS conic from 0deg = 12 o'clock; Skia sweep starts at 3 o'clock */}
                <Group
                  origin={vec(half, half)}
                  transform={[{ rotate: -Math.PI / 2 }]}
                >
                  <Circle cx={half} cy={half} r={half} opacity={0.8}>
                    <SweepGradient
                      c={vec(half, half)}
                      colors={[
                        "transparent",
                        withAlpha(t.metalBase, "00"),
                        withAlpha(t.metalBase, "FF"),
                        "transparent",
                      ]}
                      positions={[0, 0.01, 0.25, 0.5]}
                    />
                  </Circle>
                </Group>
                {/* Radial mask hole (~10–15%) */}
                <Circle cx={half} cy={half} r={half * 0.12} color={t.housingDark} />
              </Canvas>
            ) : (
              <View
                style={[
                  styles.hand,
                  {
                    backgroundColor: t.metalLight,
                    shadowColor: t.metalBase,
                  },
                ]}
              />
            )}
          </Animated.View>

          {/* Center cap — web `.chrono-center` */}
          <View style={styles.centerWrap} pointerEvents="none">
            <LinearGradient
              colors={[t.metalLight, t.metalBase]}
              start={{ x: 0.3, y: 0.3 }}
              end={{ x: 1, y: 1 }}
              style={[styles.center, { borderColor: t.housingShadow }]}
            />
          </View>
        </View>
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
  face: {
    borderWidth: 8,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  inner: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
    borderRadius: 999,
  },
  fill: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  marker: {
    position: "absolute",
    top: "8%",
    left: "50%",
    marginLeft: -6,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
  },
  handLayer: {
    zIndex: 5,
  },
  hand: {
    position: "absolute",
    top: "12%",
    left: "50%",
    marginLeft: -2,
    width: 4,
    height: "38%",
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 6,
  },
  centerWrap: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginTop: -10,
    marginLeft: -10,
    width: 20,
    height: 20,
    zIndex: 6,
  },
  center: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
  },
});
