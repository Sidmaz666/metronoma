import type { MetronomeEngine } from "@/components/metronome/engine";
import type { MetronomeState } from "@/components/metronome/engine";
import TempoSlider from "@/components/controls/TempoSlider";
import TimeSignaturePicker from "@/components/controls/TimeSignaturePicker";
import PlayButton from "@/components/controls/PlayButton";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
  popoverOpen: boolean;
  setPopoverOpen: (open: boolean) => void;
}

export default function ControlsPanel({ ui, engine, popoverOpen, setPopoverOpen }: Props) {
  return (
    <section className="controls-base">
      <TempoSlider ui={ui} engine={engine} />
      <TimeSignaturePicker
        ui={ui}
        engine={engine}
        popoverOpen={popoverOpen}
        setPopoverOpen={setPopoverOpen}
      />
      <PlayButton ui={ui} engine={engine} />
    </section>
  );
}