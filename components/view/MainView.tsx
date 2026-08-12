import type { MetronomeEngine } from "@/components/metronome/engine";
import type { MetronomeState } from "@/components/metronome/engine";
import BpmDisplay from "@/components/bpm/BpmDisplay";
import VisualizerStage from "@/components/stage/VisualizerStage";
import ControlsPanel from "@/components/controls/ControlsPanel";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
  onOpenSettings: () => void;
  popoverOpen: boolean;
  setPopoverOpen: (open: boolean) => void;
}

export default function MainView({ ui, engine, onOpenSettings, popoverOpen, setPopoverOpen }: Props) {
  return (
    <main className="view view-main">
      <div className="metronome-housing" id="metronomeHousing">
        <BpmDisplay ui={ui} onOpenSettings={onOpenSettings} />

        <VisualizerStage ui={ui} />

        <ControlsPanel
          ui={ui}
          engine={engine}
          popoverOpen={popoverOpen}
          setPopoverOpen={setPopoverOpen}
        />
      </div>
    </main>
  );
}