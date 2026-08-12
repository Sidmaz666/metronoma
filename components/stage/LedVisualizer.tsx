import type { LedStyle } from "@/components/metronome/engine";

interface Props {
  beats: number;
  style: LedStyle;
}

export default function LedVisualizer({ beats, style }: Props) {
  const barCount = style === "matrix" ? 16 : beats;
  const bars = Array.from({ length: barCount }, (_, i) => (
    <div className="led-bar" data-beat={i} key={i} />
  ));

  return (
    <div className={`vis-led l-style-${style}`}>
      <div className="led-orb" id="ledOrb" />
      <div className="led-bars" id="ledBarsContainer">
        {bars}
      </div>
    </div>
  );
}