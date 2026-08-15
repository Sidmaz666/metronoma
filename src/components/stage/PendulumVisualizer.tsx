import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Polygon, Stop } from "react-native-svg";
import type { MetronomeEngine, MetronomeState, PendulumStyle } from "@/engine";
import type { ThemeTokens } from "@/theme/tokens";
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

/**
 * 1:1 port of public/reference.html pendulum.
 * Positioning uses measured stage pixels (not left:50%) so Android centering
 * is reliable. Rod rotates around its bottom (pivot) via translate+rotate chain
 * because Reanimated transformOrigin is unreliable on Android.
 */

type WeightDims = {
  width: number;
  height: number;
  borderRadius: number;
  showDot: boolean;
  borderTopLeftRadius?: number;
  borderTopRightRadius?: number;
  borderBottomLeftRadius?: number;
  borderBottomRightRadius?: number;
};

function weightDims(style: PendulumStyle): WeightDims {
  switch (style) {
    case "neon":
      return { width: 20, height: 20, borderRadius: 10, showDot: false };
    case "baton":
      return { width: 24, height: 24, borderRadius: 12, showDot: false };
    case "fork":
      return { width: 40, height: 12, borderRadius: 2, showDot: false };
    case "bell":
      return {
        width: 30,
        height: 36,
        borderRadius: 0,
        showDot: false,
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
        borderBottomLeftRadius: 3,
        borderBottomRightRadius: 3,
      };
    default:
      return { width: 60, height: 24, borderRadius: 6, showDot: true };
  }
}

function rodWidth(style: PendulumStyle) {
  switch (style) {
    case "neon":
      return 8;
    case "baton":
      return 12;
    case "fork":
      return 30;
    case "bell":
      return 2;
    default:
      return 4;
  }
}

function WeightFace({
  style,
  dims,
  t,
}: {
  style: PendulumStyle;
  dims: WeightDims;
  t: ThemeTokens;
}) {
  const radiusStyle = {
    borderRadius: dims.borderRadius,
    borderTopLeftRadius: dims.borderTopLeftRadius ?? dims.borderRadius,
    borderTopRightRadius: dims.borderTopRightRadius ?? dims.borderRadius,
    borderBottomLeftRadius: dims.borderBottomLeftRadius ?? dims.borderRadius,
    borderBottomRightRadius: dims.borderBottomRightRadius ?? dims.borderRadius,
  };

  if (style === "neon") {
    return (
      <View
        style={[
          styles.weightInner,
          radiusStyle,
          {
            backgroundColor: t.metalLight,
            shadowColor: t.metalLight,
            shadowOpacity: 1,
            shadowRadius: 16,
            elevation: 8,
          },
        ]}
      />
    );
  }

  if (style === "baton") {
    return (
      <LinearGradient
        colors={[t.metalLight, t.metalDark]}
        start={{ x: 0.3, y: 0.3 }}
        end={{ x: 1, y: 1 }}
        style={[styles.weightInner, radiusStyle]}
      />
    );
  }

  if (style === "fork") {
    return (
      <LinearGradient
        colors={[t.metalLight, t.metalDark]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[styles.weightInner, radiusStyle]}
      />
    );
  }

  if (style === "bell") {
    return (
      <LinearGradient
        colors={[t.metalLight, t.metalBase, t.metalShadow]}
        locations={[0, 0.45, 1]}
        start={{ x: 0.3, y: 0.25 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.weightInner,
          radiusStyle,
          { borderWidth: 1, borderColor: t.housingShadow },
        ]}
      >
        <View style={styles.insetHighlight} />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[t.metalLight, t.metalBase, t.metalShadow]}
      locations={[0, 0.45, 1]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={[
        styles.weightInner,
        radiusStyle,
        {
          borderWidth: 1,
          borderColor: t.housingShadow,
          alignItems: "center",
          justifyContent: "center",
        },
      ]}
    >
      <View style={styles.insetHighlight} />
      {dims.showDot ? (
        <View style={[styles.weightDot, { backgroundColor: t.housingShadow }]} />
      ) : null}
    </LinearGradient>
  );
}

function RodBody({
  style,
  t,
}: {
  style: PendulumStyle;
  t: ThemeTokens;
}) {
  if (style === "fork") {
    return (
      <View style={[ABSOLUTE_FILL, { backgroundColor: "transparent" }]}>
        <View style={[styles.forkTine, { left: 0, backgroundColor: t.metalLight }]} />
        <View style={[styles.forkTine, { right: 0, backgroundColor: t.metalLight }]} />
      </View>
    );
  }

  if (style === "neon") {
    return (
      <View
        style={[
          ABSOLUTE_FILL,
          {
            backgroundColor: t.metalBase,
            borderRadius: 4,
            shadowColor: t.metalBase,
            shadowOpacity: 1,
            shadowRadius: 12,
            elevation: 6,
          },
        ]}
      />
    );
  }

  if (style === "bell") {
    return <View style={[ABSOLUTE_FILL, { backgroundColor: t.metalDark, borderRadius: 1 }]} />;
  }

  if (style === "baton") {
    return (
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <SvgGradient id="batonGrad" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={t.housingDark} />
            <Stop offset="0.5" stopColor={t.metalBase} />
            <Stop offset="1" stopColor={t.housingDark} />
          </SvgGradient>
        </Defs>
        <Polygon points="40,0 60,0 100,100 0,100" fill="url(#batonGrad)" />
      </Svg>
    );
  }

  return (
    <LinearGradient
      colors={[t.metalDark, t.metalLight, t.metalDark]}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={[ABSOLUTE_FILL, { borderRadius: 2 }]}
    />
  );
}

function GearRing({ color }: { color: string }) {
  return (
    <Svg width={120} height={120}>
      <Circle
        cx={60}
        cy={60}
        r={56}
        stroke={color}
        strokeWidth={4}
        strokeDasharray="1.5 5"
        fill="none"
        opacity={0.5}
      />
    </Svg>
  );
}

export default function PendulumVisualizer({ ui, engine }: Props) {
  const t = getTokens(ui.activeTheme);
  const rotation = useSharedValue(0);
  const gearSpin = useSharedValue(0);
  const rodH = useSharedValue(0);
  const [stage, setStage] = useState({ w: 0, h: 0 });

  const w = weightDims(ui.pendulumStyle);
  const rw = rodWidth(ui.pendulumStyle);
  const weightBottomPct = 20 + ((ui.bpm - 40) / 200) * 50;

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width <= 0 || height <= 0) return;
    setStage({ w: width, h: height });
    rodH.value = height * 0.7;
  };

  useEffect(() => {
    return engine.subscribeVisual((frame) => {
      if (!frame.isPlaying || !ui.motion) {
        rotation.value = withTiming(0, {
          duration: 120,
          reduceMotion: ReduceMotion.Never,
        });
        return;
      }
      rotation.value = Math.cos(frame.continuousBeat * Math.PI) * ui.swingAngle;
    });
  }, [engine, rotation, ui.motion, ui.swingAngle]);

  useEffect(() => {
    if (ui.isPlaying) {
      gearSpin.value = 0;
      gearSpin.value = withRepeat(
        withTiming(360, {
          duration: 8000,
          easing: Easing.linear,
          reduceMotion: ReduceMotion.Never,
        }),
        -1,
        false,
        undefined,
        ReduceMotion.Never,
      );
    } else {
      cancelAnimation(gearSpin);
    }
  }, [gearSpin, ui.isPlaying]);

  // Rotate around bottom center (CSS transform-origin: bottom center)
  const rodAnim = useAnimatedStyle(() => {
    const h = rodH.value;
    return {
      transform: [
        { translateY: h / 2 },
        { rotate: `${rotation.value}deg` },
        { translateY: -h / 2 },
      ],
    };
  });

  const gearAnim = useAnimatedStyle(() => ({
    transform: [{ rotate: `${gearSpin.value}deg` }],
  }));

  const cx = stage.w / 2;
  const rodHeight = stage.h * 0.7;
  const rodBottom = stage.h * 0.14;
  const gearBottom = stage.h * 0.08;
  const pivotBottom = stage.h * 0.12;
  const ready = stage.w > 0 && stage.h > 0;

  return (
    <View style={styles.root} onLayout={onLayout} pointerEvents="none">
      {ready ? (
        <>
          {/* .gear-bg — bottom 8%, centered 120×120 */}
          <Animated.View
            style={[
              styles.gear,
              {
                left: cx - 60,
                bottom: gearBottom,
              },
              gearAnim,
            ]}
          >
            <GearRing color={t.housingShadow} />
          </Animated.View>

          {/* .pendulum-rod — bottom 14%, height 70%, origin at bottom/pivot */}
          <Animated.View
            style={[
              styles.rod,
              {
                left: cx - rw / 2,
                bottom: rodBottom,
                width: rw,
                height: rodHeight,
              },
              rodAnim,
            ]}
          >
            <RodBody style={ui.pendulumStyle} t={t} />

            {/* .pendulum-weight — centered on rod */}
            <View
              style={[
                styles.weight,
                {
                  width: w.width,
                  height: w.height,
                  left: rw / 2 - w.width / 2,
                  bottom: `${weightBottomPct}%`,
                  shadowColor: "#000",
                  shadowOpacity: 0.8,
                  shadowRadius: 4,
                  shadowOffset: { width: 0, height: 4 },
                  elevation: 8,
                },
              ]}
            >
              <WeightFace style={ui.pendulumStyle} dims={w} t={t} />
            </View>
          </Animated.View>

          {/* .pivot-point — bottom 12%, 24×24 hub */}
          <View
            style={[
              styles.pivotWrap,
              {
                left: cx - 12,
                bottom: pivotBottom,
              },
            ]}
          >
            <LinearGradient
              colors={[t.metalLight, t.metalBase, t.metalShadow]}
              locations={[0, 0.55, 1]}
              start={{ x: 0.3, y: 0.3 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.pivot,
                {
                  borderColor: t.housingShadow,
                  shadowColor: "#000",
                  shadowOpacity: 0.8,
                  shadowRadius: 4,
                  shadowOffset: { width: 0, height: 4 },
                  elevation: 10,
                },
              ]}
            />
          </View>
        </>
      ) : null}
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
  gear: {
    position: "absolute",
    width: 120,
    height: 120,
    zIndex: 3,
  },
  rod: {
    position: "absolute",
    zIndex: 5,
  },
  forkTine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 4,
    borderRadius: 1,
  },
  weight: {
    position: "absolute",
    zIndex: 7,
    overflow: "hidden",
  },
  weightInner: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  weightDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    zIndex: 2,
  },
  insetHighlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  pivotWrap: {
    position: "absolute",
    width: 24,
    height: 24,
    zIndex: 6,
  },
  pivot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
  },
});
