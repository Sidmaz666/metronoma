import { useEffect, useState } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { getScreenCornerRadius } from "@/utils/screenShape";

interface Props {
  tick: boolean;
  accentBeat: boolean;
  borderColor: string;
  accentColor: string;
  ambientColor: string;
  enabled: boolean;
  /** Screen corner radius — curved phones get matching rounded pulse. */
  cornerRadius?: number;
}

const FILL = {
  position: "absolute" as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
};

/**
 * Full-viewport beat flash. Corner radius tracks curved vs square displays.
 */
export default function HousingBeatFlash({
  tick,
  accentBeat,
  borderColor,
  accentColor,
  ambientColor,
  enabled,
  cornerRadius: cornerRadiusProp,
}: Props) {
  const opacity = useSharedValue(0);
  const [cornerRadius, setCornerRadius] = useState(() => {
    if (cornerRadiusProp != null) return cornerRadiusProp;
    const { width, height } = Dimensions.get("window");
    return getScreenCornerRadius(width, height);
  });

  useEffect(() => {
    if (cornerRadiusProp != null) {
      setCornerRadius(cornerRadiusProp);
      return;
    }
    const sync = () => {
      const { width, height } = Dimensions.get("window");
      setCornerRadius(getScreenCornerRadius(width, height));
    };
    sync();
    const sub = Dimensions.addEventListener("change", sync);
    return () => sub.remove();
  }, [cornerRadiusProp]);

  useEffect(() => {
    if (!enabled) {
      opacity.value = 0;
      return;
    }
    if (tick) {
      opacity.value = 1;
      opacity.value = withTiming(0, {
        duration: 120,
        reduceMotion: ReduceMotion.Never,
      });
    }
  }, [enabled, opacity, tick]);

  const anim = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (!enabled) return null;

  const edge = accentBeat ? accentColor : borderColor;
  const r = Math.max(0, cornerRadius);

  return (
    <Animated.View pointerEvents="none" style={[FILL, styles.wrap, anim]}>
      <View
        style={[
          FILL,
          {
            borderWidth: 4,
            borderColor: edge,
            borderRadius: r,
          },
        ]}
      />
      <View
        style={[
          FILL,
          {
            borderWidth: 12,
            borderColor: ambientColor,
            borderRadius: Math.max(0, r - 2),
            opacity: 0.45,
          },
        ]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    zIndex: 100,
    elevation: 100,
  },
});
