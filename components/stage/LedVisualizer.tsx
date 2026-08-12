import type { LedStyle } from "@/components/metronome/engine";

interface Props {
  beats: number;
  style: LedStyle;
  accent: boolean;
}

export default function LedVisualizer({ beats, style, accent }: Props) {
  const barCount = style === "matrix" ? 16 : beats;
  const bars = Array.from({ length: barCount }, (_, i) => {
    const accentBar = style === "matrix" ? i < barCount / Math.max(1, beats) : i === 0;
    return (
      <div
        className={`led-bar${accent && accentBar ? " accent" : ""}`}
        data-beat={i}
        key={i}
      />
    );
  });

  return (
    <div className={`vis-led l-style-${style}`}>
      <div className="led-orb" id="ledOrb" />
      <div className="led-bars" id="ledBarsContainer">
        {bars}
      </div>
    </div>
  );
}