import type { PendulumStyle } from "@/components/metronome/engine";

interface Props {
  bpm: number;
  style: PendulumStyle;
}

/**
 * Weight position mirrors the reference updateWeightPosition():
 * bottom = 20 + ((bpm - 40) / 200) * 50 %
 */
export default function PendulumVisualizer({ bpm, style }: Props) {
  const weightBottom = 20 + ((bpm - 40) / 200) * 50;
  return (
    <div className={`vis-pendulum p-style-${style}`}>
      <div className="gear-bg" />
      <div className="pivot-point" />
      <div className="pendulum-rod" id="pendulumRod">
        <div className="pendulum-weight" id="pendulumWeight" style={{ bottom: `${weightBottom}%` }} />
      </div>
    </div>
  );
}