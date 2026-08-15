import { StyleSheet, View } from "react-native";
import type { MetronomeEngine, MetronomeState } from "@/engine";
import { getTokens } from "@/theme/useTheme";
import BpmDisplay from "@/components/bpm/BpmDisplay";
import ControlsPanel from "@/components/controls/ControlsPanel";
import VisualizerStage from "@/components/stage/VisualizerStage";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
  onOpenSettings: () => void;
  popoverOpen: boolean;
  setPopoverOpen: (open: boolean) => void;
  tick?: boolean;
  accentBeat?: boolean;
  /** Gesture / home-indicator inset — applied inside controls so housing fills the screen. */
  bottomInset?: number;
}

export default function MainView({
  ui,
  engine,
  onOpenSettings,
  popoverOpen,
  setPopoverOpen,
  tick,
  accentBeat,
  bottomInset = 0,
}: Props) {
  const t = getTokens(ui.activeTheme);

  return (
    <View style={[styles.housing, { backgroundColor: t.housingBase }]}>
      <BpmDisplay
        ui={ui}
        onOpenSettings={onOpenSettings}
        tick={tick}
        accentBeat={accentBeat}
      />
      <VisualizerStage ui={ui} engine={engine} />
      <ControlsPanel
        ui={ui}
        engine={engine}
        popoverOpen={popoverOpen}
        setPopoverOpen={setPopoverOpen}
        bottomInset={bottomInset}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  housing: {
    flex: 1,
    overflow: "hidden",
    position: "relative",
  },
});
