import type { MetronomeEngine } from "@/components/metronome/engine";
import type { MetronomeState } from "@/components/metronome/engine";
import SettingsPanel from "@/components/settings/SettingsPanel";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
  onCloseSettings: () => void;
}

export default function SettingsView({ ui, engine, onCloseSettings }: Props) {
  return (
    <aside className="view view-settings">
      <SettingsPanel ui={ui} engine={engine} onCloseSettings={onCloseSettings} />
    </aside>
  );
}