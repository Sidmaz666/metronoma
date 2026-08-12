import { Settings } from "lucide-react";
import type { MetronomeState } from "@/components/metronome/engine";
import { getTempoMarking } from "@/components/metronome/engine";

interface Props {
  ui: MetronomeState;
  onOpenSettings: () => void;
}

export default function BpmDisplay({ ui, onOpenSettings }: Props) {
  return (
    <div className="bpm-display-block">
      <button className="settings-btn" id="openSettingsBtn" onClick={onOpenSettings} aria-label="Settings">
        <Settings size={16} />
      </button>
      <div className="bpm-value" id="bpmValue">
        {ui.bpm}
      </div>
      <div className="bpm-label">Beats / Min</div>
      <div className="bpm-marking" id="bpmMarking">
        {getTempoMarking(ui.bpm)}
      </div>
      <div className="time-sig-display" id="timeSigDisplay">
        {ui.timeSigText}
      </div>
    </div>
  );
}