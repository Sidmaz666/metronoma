import type { MetronomeEngine } from "@/components/metronome/engine";
import type { MetronomeState } from "@/components/metronome/engine";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
}

export default function PlayButton({ ui, engine }: Props) {
  return (
    <button
      className={`play-btn${ui.isPlaying ? " playing" : ""}`}
      id="playBtn"
      onClick={() => engine.togglePlay()}
      aria-label="Play"
    >
      <div className={ui.isPlaying ? "pause-icon" : "play-icon"} id="playIcon" />
    </button>
  );
}