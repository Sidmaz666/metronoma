import { Circle, Clock, Waves, X } from "lucide-react";
import type { MetronomeEngine, MetronomeState } from "@/components/metronome/engine";
import type { DialOption } from "@/components/settings/DialOptions";
import DialOptions from "@/components/settings/DialOptions";
import SwatchGrid from "@/components/settings/SwatchGrid";
import OptionGroup from "@/components/settings/OptionGroup";
import Toggle from "@/components/settings/Toggle";
import SettingsSlider from "@/components/settings/SettingsSlider";
import { CANVAS_STYLE_ICONS, type CanvasStyleKey } from "@/components/metronome/icons";

const MAIN_VIS_OPTIONS: DialOption[] = [
  { value: "pendulum", label: "Pendulum", icon: Waves },
  { value: "chrono", label: "Chronograph", icon: Clock },
  { value: "led", label: "LED", icon: Circle },
];

const PENDULUM_STYLE_OPTIONS: DialOption[] = [
  { value: "classic", label: "Classic" },
  { value: "neon", label: "Neon" },
  { value: "baton", label: "Baton" },
  { value: "fork", label: "Fork" },
  { value: "bell", label: "Bell" },
];

const CHRONO_STYLE_OPTIONS: DialOption[] = [
  { value: "classic", label: "Classic" },
  { value: "minimal", label: "Minimal" },
  { value: "radar", label: "Radar" },
];

const LED_STYLE_OPTIONS: DialOption[] = [
  { value: "orb", label: "Orb" },
  { value: "matrix", label: "Matrix" },
];

const CANVAS_OPTION_ORDER: { key: CanvasStyleKey; label: string }[] = [
  { key: "Sine", label: "Sine" },
  { key: "Pulse", label: "Pulse" },
  { key: "Equalizer", label: "Equalizer" },
  { key: "Cardio", label: "Cardio" },
  { key: "Waves", label: "Waves" },
  { key: "March", label: "March" },
  { key: "Cymatics", label: "Cymatics" },
  { key: "Bounce", label: "Bounce" },
  { key: "Rain", label: "Rain" },
  { key: "Candle", label: "Candle" },
  { key: "Bubbles", label: "Bubbles" },
  { key: "Warp", label: "Warp" },
  { key: "Orbit", label: "Orbit" },
  { key: "Burst", label: "Burst" },
  { key: "Spiral", label: "Spiral" },
  { key: "Hearts", label: "Hearts" },
  { key: "Stars", label: "Stars" },
  { key: "Dust", label: "Dust" },
  { key: "Ripple", label: "Ripple" },
];

const CANVAS_OPTIONS: DialOption[] = CANVAS_OPTION_ORDER.map(({ key, label }) => ({
  value: key,
  label,
  icon: CANVAS_STYLE_ICONS[key],
}));

const SOUND_OPTIONS = [
  { value: "analog", label: "Analog Tick" },
  { value: "digital", label: "Digital Beep" },
  { value: "wood", label: "Wood Block" },
  { value: "clave", label: "Clave" },
  { value: "drum", label: "Drum Kit" },
  { value: "bell", label: "Tibetan Bell" },
  { value: "tabla", label: "Indian Tabla" },
  { value: "voice", label: "Voice Count" },
];

const LIGHT_OPTIONS = [
  { value: "pulse", label: "Pulse to Beat" },
  { value: "rgb", label: "RGB Shift" },
  { value: "static", label: "Static Glow" },
  { value: "off", label: "Off" },
];

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
  onCloseSettings: () => void;
}

export default function SettingsPanel({ ui, engine, onCloseSettings }: Props) {
  const accentVol = Math.round(ui.accentVolume * 100);
  const regularVol = Math.round(ui.regularVolume * 100);
  const hapticIntensity = Math.round(ui.hapticIntensity * 100);

  return (
    <div className="settings-panel">
      <header className="settings-header">
        <h2 className="settings-title">Configuration</h2>
        <button className="icon-btn" id="closeSettingsBtn" onClick={onCloseSettings} aria-label="Close">
          <X size={16} />
        </button>
      </header>

      <div className="settings-list">
        <div className="setting-group">
          <div className="group-title">Mechanical Visualizer</div>
          <DialOptions
            options={MAIN_VIS_OPTIONS}
            id="mainVisOptions"
            dataAttr="data-dial"
            active={ui.visualizer === "canvas" ? "" : ui.visualizer}
            onSelect={(v) => engine.selectMainVisualizer(v as "pendulum" | "chrono" | "led")}
          />
        </div>

        <div className="setting-group" id="pendulumStyleGroup" style={{ display: ui.visualizer === "pendulum" ? "flex" : "none" }}>
          <div className="group-title">Pendulum Style</div>
          <DialOptions
            options={PENDULUM_STYLE_OPTIONS}
            dataAttr="data-pstyle"
            active={ui.pendulumStyle}
            onSelect={(v) => engine.selectPendulumStyle(v as MetronomeState["pendulumStyle"])}
          />
        </div>

        <div className="setting-group" id="chronoStyleGroup" style={{ display: ui.visualizer === "chrono" ? "flex" : "none" }}>
          <div className="group-title">Chronograph Style</div>
          <DialOptions
            options={CHRONO_STYLE_OPTIONS}
            dataAttr="data-cstyle"
            active={ui.chronoStyle}
            onSelect={(v) => engine.selectChronoStyle(v as MetronomeState["chronoStyle"])}
          />
        </div>

        <div className="setting-group" id="ledStyleGroup" style={{ display: ui.visualizer === "led" ? "flex" : "none" }}>
          <div className="group-title">LED Style</div>
          <DialOptions
            options={LED_STYLE_OPTIONS}
            dataAttr="data-lstyle"
            active={ui.ledStyle}
            onSelect={(v) => engine.selectLedStyle(v as MetronomeState["ledStyle"])}
          />
        </div>

        <div className="setting-group">
          <div className="group-title">Canvas &amp; Rhythm Effects</div>
          <DialOptions
            options={CANVAS_OPTIONS}
            id="canvasVisOptions"
            dataAttr="data-canvas"
            active={ui.visualizer === "canvas" ? ui.canvasStyle : ""}
            onSelect={(v) => engine.selectCanvasStyle(v)}
          />
        </div>

        <div className="setting-group">
          <div className="group-title">Material &amp; Finish</div>
          <SwatchGrid ui={ui} engine={engine} />
        </div>

        <div className="setting-group">
          <div className="group-title">Ambient Lighting</div>
          <OptionGroup
            options={LIGHT_OPTIONS}
            dataAttr="data-light"
            active={ui.ambientMode}
            onSelect={(v) => engine.selectAmbientMode(v as MetronomeState["ambientMode"])}
          />
          <div className="setting-row" style={{ marginTop: 8 }}>
            <span>Custom Ambient Color</span>
            <input
              type="color"
              id="ambientColorPicker"
              value={ui.ambientColor}
              onChange={(e) => engine.setAmbientColor(e.target.value)}
            />
          </div>
          <SettingsSlider
            id="glowOpacitySlider"
            label="Glow Opacity"
            valueLabel={`${Math.round(ui.glowOpacity * 100)}%`}
            labelId="glowOpacityLabel"
            min={10}
            max={100}
            value={Math.round(ui.glowOpacity * 100)}
            onChange={(v) => engine.setGlowOpacity(v / 100)}
            style={{ marginTop: 12 }}
          />
        </div>

        <div className="setting-group">
          <div className="group-title">Audio &amp; Haptics</div>
          <OptionGroup
            options={SOUND_OPTIONS}
            dataAttr="data-sound"
            active={ui.sound}
            onSelect={(v) => engine.selectSound(v as MetronomeState["sound"])}
            showCheck
          />
          <SettingsSlider
            id="accentVolSlider"
            label="Accent Volume"
            valueLabel={`${accentVol}%`}
            labelId="accentVolLabel"
            min={0}
            max={100}
            value={accentVol}
            onChange={(v) => engine.setState({ accentVolume: v / 100 })}
            style={{ marginTop: 8 }}
          />
          <SettingsSlider
            id="regVolSlider"
            label="Regular Volume"
            valueLabel={`${regularVol}%`}
            labelId="regVolLabel"
            min={0}
            max={100}
            value={regularVol}
            onChange={(v) => engine.setState({ regularVolume: v / 100 })}
          />
      <div className="setting-row" style={{ marginTop: 16 }}>
        <span>Haptic Feedback (Vibration)</span>
        <Toggle on={ui.haptics} id="toggleHaptics" onClick={() => engine.toggleHaptics()} />
      </div>
      <SettingsSlider
        id="hapticIntensitySlider"
        label="Vibration Strength"
        valueLabel={`${hapticIntensity}%`}
        labelId="hapticIntensityLabel"
        min={0}
        max={100}
        value={hapticIntensity}
        onChange={(v) => {
          engine.setState({ hapticIntensity: v / 100 });
          engine.vibrate(30);
        }}
        style={{ marginTop: 12 }}
      />
        </div>

        <div className="setting-group">
          <div className="group-title">Mechanics</div>
          <SettingsSlider
            id="angleSlider"
            label="Pendulum Swing Angle"
            valueLabel={`${ui.swingAngle}°`}
            labelId="angleLabel"
            min={15}
            max={45}
            value={ui.swingAngle}
            onChange={(v) => engine.setState({ swingAngle: v })}
          />
          <div className="setting-row">
            <span>Accent Downbeat</span>
            <Toggle on={ui.accent} id="toggleAccent" onClick={() => engine.toggleAccent()} />
          </div>
          <div className="setting-row">
            <span>Pendulum Motion</span>
            <Toggle on={ui.motion} id="toggleMotion" onClick={() => engine.toggleMotion()} />
          </div>
        </div>

        <div className="setting-group" style={{ marginBottom: 20 }}>
          <div className="group-title">Danger Zone</div>
          <button className="reset-btn" id="resetBtn" onClick={() => engine.resetSettings()}>
            Reset All Settings
          </button>
        </div>
      </div>
    </div>
  );
}