import { StyleSheet, View } from "react-native";
import type { MetronomeEngine, MetronomeState } from "@/engine";
import CanvasVisualizer from "./CanvasVisualizer";
import ChronoVisualizer from "./ChronoVisualizer";
import LedVisualizer from "./LedVisualizer";
import PendulumVisualizer from "./PendulumVisualizer";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
}

export default function VisualizerStage({ ui, engine }: Props) {
  return (
    <View style={styles.stage}>
      {ui.visualizer === "pendulum" && <PendulumVisualizer ui={ui} engine={engine} />}
      {ui.visualizer === "chrono" && <ChronoVisualizer ui={ui} engine={engine} />}
      {ui.visualizer === "led" && <LedVisualizer ui={ui} engine={engine} />}
      {ui.visualizer === "canvas" && <CanvasVisualizer ui={ui} engine={engine} />}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    minHeight: 120,
    width: "100%",
    overflow: "hidden",
    position: "relative",
  },
});
