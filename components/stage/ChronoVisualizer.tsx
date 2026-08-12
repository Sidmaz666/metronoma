import type { ReactNode } from "react";
import type { ChronoStyle } from "@/components/metronome/engine";

interface Props {
  beats: number;
  accent: boolean;
  style: ChronoStyle;
}

export default function ChronoVisualizer({ beats, accent, style }: Props) {
  const markers: ReactNode[] = [];
  if (style !== "minimal") {
    for (let i = 0; i < beats; i++) {
      const angle = (i / beats) * 360;
      const isAccent = i === 0 && accent;
      markers.push(
        <div className="marker-wrap" style={{ transform: `rotate(${angle}deg)` }} key={i}>
          <div className={`chrono-beat-marker${isAccent ? " accent" : ""}`} data-beat={i} />
        </div>,
      );
    }
  }

  return (
    <div className={`vis-chrono c-style-${style}`}>
      <div className="chrono-face">
        <div className="chrono-markers-container">{markers}</div>
        <div className="chrono-hand-container" id="chronoHandContainer">
          <div className="chrono-hand" />
        </div>
        <div className="chrono-center" />
      </div>
    </div>
  );
}