import type { MetronomeState } from "@/components/metronome/engine";
import PendulumVisualizer from "@/components/stage/PendulumVisualizer";
import ChronoVisualizer from "@/components/stage/ChronoVisualizer";
import LedVisualizer from "@/components/stage/LedVisualizer";

interface Props {
  ui: MetronomeState;
}

export default function VisualizerStage({ ui }: Props) {
  return (
    <div className="visualizer-stage" id="visualizerStage">
      <canvas id="visCanvas" />
      {ui.visualizer === "pendulum" && (
        <PendulumVisualizer bpm={ui.bpm} style={ui.pendulumStyle} />
      )}
      {ui.visualizer === "chrono" && (
        <ChronoVisualizer
          beats={ui.beatsPerMeasure}
          accent={ui.accent}
          style={ui.chronoStyle}
        />
      )}
      {ui.visualizer === "led" && (
        <LedVisualizer beats={ui.beatsPerMeasure} style={ui.ledStyle} accent={ui.accent} />
      )}
    </div>
  );
}