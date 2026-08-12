import type { MetronomeEngine } from "@/components/metronome/engine";
import type { MetronomeState } from "@/components/metronome/engine";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
}

export default function TempoSlider({ ui, engine }: Props) {
  return (
    <div className="slider-container">
      <div className="slider-header">
        <span>40 Largo</span>
        <span>240 Presto</span>
      </div>
      <input
        type="range"
        className="tempo-slider"
        id="tempoSlider"
        min="40"
        max="240"
        value={ui.bpm}
        onChange={(e) => engine.setState({ bpm: parseInt(e.target.value, 10) })}
        aria-label="Tempo"
      />
    </div>
  );
}