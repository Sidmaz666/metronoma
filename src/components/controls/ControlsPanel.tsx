import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import type { MetronomeEngine, MetronomeState } from "@/engine";
import { getTokens } from "@/theme/useTheme";
import PlayButton from "./PlayButton";
import TempoSlider from "./TempoSlider";
import TimeSignaturePicker from "./TimeSignaturePicker";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
  popoverOpen: boolean;
  setPopoverOpen: (open: boolean) => void;
  bottomInset?: number;
}

/**
 * Matches web `.controls-base` gradient — extends into the home-gesture area
 * so there is no separate “footer strip” of a different color.
 */
export default function ControlsPanel({
  ui,
  engine,
  popoverOpen,
  setPopoverOpen,
  bottomInset = 0,
}: Props) {
  const t = getTokens(ui.activeTheme);

  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={[t.housingDark, t.housingShadow]}
        style={[styles.base, { paddingBottom: 12 + bottomInset }]}
      >
        <TempoSlider ui={ui} engine={engine} />
        <TimeSignaturePicker
          ui={ui}
          engine={engine}
          popoverOpen={popoverOpen}
          setPopoverOpen={setPopoverOpen}
        />
        <PlayButton ui={ui} engine={engine} />
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexShrink: 0,
  },
  base: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
});
