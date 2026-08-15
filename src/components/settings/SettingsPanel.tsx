import Slider from "@react-native-community/slider";
import { LinearGradient } from "expo-linear-gradient";
import type { LucideIcon } from "lucide-react-native";
import { X } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { CANVAS_STYLES, type MetronomeEngine, type MetronomeState } from "@/engine";
import { CANVAS_STYLE_ICONS, MAIN_VIS_ICONS, type CanvasStyleKey } from "@/components/icons";
import AmbientColorPicker from "@/components/settings/AmbientColorPicker";
import { THEME_SWATCHES } from "@/theme/tokens";
import { getTokens } from "@/theme/useTheme";

type DialOpt = { value: string; label: string; icon?: LucideIcon };

const MAIN_VIS_OPTIONS: DialOpt[] = [
  { value: "pendulum", label: "Pendulum", icon: MAIN_VIS_ICONS.pendulum },
  { value: "chrono", label: "Chronograph", icon: MAIN_VIS_ICONS.chrono },
  { value: "led", label: "LED", icon: MAIN_VIS_ICONS.led },
];

const PENDULUM_STYLE_OPTIONS: DialOpt[] = [
  { value: "classic", label: "Classic" },
  { value: "neon", label: "Neon" },
  { value: "baton", label: "Baton" },
  { value: "fork", label: "Fork" },
  { value: "bell", label: "Bell" },
];

const CHRONO_STYLE_OPTIONS: DialOpt[] = [
  { value: "classic", label: "Classic" },
  { value: "minimal", label: "Minimal" },
  { value: "radar", label: "Radar" },
];

const LED_STYLE_OPTIONS: DialOpt[] = [
  { value: "orb", label: "Orb" },
  { value: "matrix", label: "Matrix" },
];

const SOUND_OPTIONS = [
  { value: "analog", label: "Analog Tick" },
  { value: "digital", label: "Digital Beep" },
  { value: "wood", label: "Wood Block" },
  { value: "clave", label: "Clave" },
  { value: "drum", label: "Drum Kit" },
  { value: "bell", label: "Tibetan Bell" },
  { value: "tabla", label: "Indian Tabla" },
  { value: "voice", label: "Voice Count" },
] as const;

const LIGHT_OPTIONS = [
  { value: "pulse", label: "Pulse to Beat" },
  { value: "rgb", label: "RGB Shift" },
  { value: "static", label: "Static Glow" },
  { value: "off", label: "Off" },
] as const;

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
  onCloseSettings: () => void;
}

const CANVAS_OPTIONS: DialOpt[] = CANVAS_STYLES.map((s) => ({
  value: s,
  label: s,
  icon: CANVAS_STYLE_ICONS[s as CanvasStyleKey],
}));

function DialGrid({
  options,
  active,
  onSelect,
  metalBase,
  metalLight,
  textDim,
  btnActiveText,
  borderColor,
}: {
  options: readonly DialOpt[];
  active: string;
  onSelect: (v: string) => void;
  metalBase: string;
  metalLight: string;
  textDim: string;
  btnActiveText: string;
  borderColor: string;
}) {
  return (
    <View style={styles.dialGrid}>
      {options.map((opt) => {
        const isActive = active === opt.value;
        const Icon = opt.icon;
        const color = isActive ? btnActiveText : textDim;
        return (
          <Pressable
            key={opt.value}
            style={[
              styles.dialBtn,
              {
                borderColor: isActive ? metalLight : borderColor,
                backgroundColor: isActive ? metalBase : "rgba(0,0,0,0.3)",
              },
            ]}
            onPress={() => onSelect(opt.value)}
          >
            {Icon ? (
              <View style={{ marginBottom: 4 }}>
                <Icon size={16} color={color} />
              </View>
            ) : null}
            <Text
              style={{
                color,
                fontWeight: "700",
                fontSize: 12,
                textAlign: "center",
              }}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function OptionList({
  options,
  active,
  onSelect,
  showCheck,
  metalBase,
  metalLight,
  textDim,
  btnActiveText,
  borderColor,
}: {
  options: readonly { value: string; label: string }[];
  active: string;
  onSelect: (v: string) => void;
  showCheck?: boolean;
  metalBase: string;
  metalLight: string;
  textDim: string;
  btnActiveText: string;
  borderColor: string;
}) {
  return (
    <View style={styles.optGroup}>
      {options.map((opt) => {
        const isActive = active === opt.value;
        return (
          <Pressable
            key={opt.value}
            style={[
              styles.optBtn,
              {
                borderColor: isActive ? metalLight : borderColor,
                backgroundColor: isActive ? metalBase : "rgba(0,0,0,0.3)",
              },
            ]}
            onPress={() => onSelect(opt.value)}
          >
            <Text style={{ color: isActive ? btnActiveText : textDim, fontSize: 14 }}>
              {opt.label}
            </Text>
            {showCheck && isActive ? (
              <Text style={{ color: btnActiveText, fontWeight: "700" }}>✓</Text>
            ) : (
              <View />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

function Toggle({
  on,
  onPress,
  metalBase,
  housingShadow,
  borderColor,
  btnActiveText,
  metalDark,
}: {
  on: boolean;
  onPress: () => void;
  metalBase: string;
  housingShadow: string;
  borderColor: string;
  btnActiveText: string;
  metalDark: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.toggle,
        {
          backgroundColor: on ? metalBase : housingShadow,
          borderColor,
        },
      ]}
    >
      <View
        style={[
          styles.toggleKnob,
          {
            backgroundColor: on ? btnActiveText : metalDark,
            transform: [{ translateX: on ? 22 : 0 }],
          },
        ]}
      />
    </Pressable>
  );
}

function SettingsSliderRow({
  label,
  valueLabel,
  min,
  max,
  value,
  onChange,
  metalBase,
  housingShadow,
  textMain,
}: {
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
  metalBase: string;
  housingShadow: string;
  textMain: string;
}) {
  return (
    <View style={styles.sliderRow}>
      <View style={styles.rowHeader}>
        <Text style={{ color: textMain, fontSize: 15 }}>{label}</Text>
        <Text style={{ color: metalBase, fontWeight: "700" }}>{valueLabel}</Text>
      </View>
      <Slider
        minimumValue={min}
        maximumValue={max}
        step={1}
        value={value}
        minimumTrackTintColor={metalBase}
        maximumTrackTintColor={housingShadow}
        thumbTintColor={metalBase}
        onValueChange={onChange}
      />
    </View>
  );
}

export default function SettingsPanel({ ui, engine, onCloseSettings }: Props) {
  const t = getTokens(ui.activeTheme);
  const accentVol = Math.round(ui.accentVolume * 100);
  const regularVol = Math.round(ui.regularVolume * 100);
  const hapticIntensity = Math.round(ui.hapticIntensity * 100);

  return (
    <View style={[styles.panel, { backgroundColor: t.housingBase }]}>
      <View style={[styles.header, { borderBottomColor: t.borderColor }]}>
        <Text style={[styles.title, { color: t.metalLight }]}>Configuration</Text>
        <Pressable
          style={[styles.iconBtn, { borderColor: t.borderColor }]}
          onPress={onCloseSettings}
          accessibilityLabel="Close"
        >
          <X size={16} color={t.textDim} />
        </Pressable>
      </View>

      <ScrollView style={styles.list} contentContainerStyle={{ gap: 28, paddingBottom: 40 }}>
        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: t.metalDark, borderBottomColor: t.borderColor }]}>
            Mechanical Visualizer
          </Text>
          <DialGrid
            options={MAIN_VIS_OPTIONS}
            active={ui.visualizer === "canvas" ? "" : ui.visualizer}
            onSelect={(v) => engine.selectMainVisualizer(v as "pendulum" | "chrono" | "led")}
            metalBase={t.metalBase}
            metalLight={t.metalLight}
            textDim={t.textDim}
            btnActiveText={t.btnActiveText}
            borderColor={t.borderColor}
          />
        </View>

        {ui.visualizer === "pendulum" && (
          <View style={styles.group}>
            <Text style={[styles.groupTitle, { color: t.metalDark, borderBottomColor: t.borderColor }]}>
              Pendulum Style
            </Text>
            <DialGrid
              options={PENDULUM_STYLE_OPTIONS}
              active={ui.pendulumStyle}
              onSelect={(v) =>
                engine.selectPendulumStyle(v as MetronomeState["pendulumStyle"])
              }
              metalBase={t.metalBase}
              metalLight={t.metalLight}
              textDim={t.textDim}
              btnActiveText={t.btnActiveText}
              borderColor={t.borderColor}
            />
          </View>
        )}

        {ui.visualizer === "chrono" && (
          <View style={styles.group}>
            <Text style={[styles.groupTitle, { color: t.metalDark, borderBottomColor: t.borderColor }]}>
              Chronograph Style
            </Text>
            <DialGrid
              options={CHRONO_STYLE_OPTIONS}
              active={ui.chronoStyle}
              onSelect={(v) => engine.selectChronoStyle(v as MetronomeState["chronoStyle"])}
              metalBase={t.metalBase}
              metalLight={t.metalLight}
              textDim={t.textDim}
              btnActiveText={t.btnActiveText}
              borderColor={t.borderColor}
            />
          </View>
        )}

        {ui.visualizer === "led" && (
          <View style={styles.group}>
            <Text style={[styles.groupTitle, { color: t.metalDark, borderBottomColor: t.borderColor }]}>
              LED Style
            </Text>
            <DialGrid
              options={LED_STYLE_OPTIONS}
              active={ui.ledStyle}
              onSelect={(v) => engine.selectLedStyle(v as MetronomeState["ledStyle"])}
              metalBase={t.metalBase}
              metalLight={t.metalLight}
              textDim={t.textDim}
              btnActiveText={t.btnActiveText}
              borderColor={t.borderColor}
            />
          </View>
        )}

        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: t.metalDark, borderBottomColor: t.borderColor }]}>
            Canvas & Rhythm Effects
          </Text>
          <DialGrid
            options={CANVAS_OPTIONS}
            active={ui.visualizer === "canvas" ? ui.canvasStyle : ""}
            onSelect={(v) => engine.selectCanvasStyle(v)}
            metalBase={t.metalBase}
            metalLight={t.metalLight}
            textDim={t.textDim}
            btnActiveText={t.btnActiveText}
            borderColor={t.borderColor}
          />
        </View>

        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: t.metalDark, borderBottomColor: t.borderColor }]}>
            Material & Finish
          </Text>
          <View style={styles.swatchGrid}>
            {THEME_SWATCHES.map((s) => {
              const tokens = s.theme === "random" ? null : getTokens(s.theme);
              const active = ui.theme === s.theme;
              return (
                <Pressable
                  key={s.theme}
                  onPress={() => engine.selectTheme(s.theme)}
                  style={[styles.swatchWrap, active && { borderColor: t.metalLight, borderWidth: 2 }]}
                >
                  {s.theme === "random" ? (
                    <LinearGradient
                      colors={["#ff0000", "#ff8800", "#ffff00", "#00cc88", "#00aaff", "#aa00ff"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.swatch}
                    >
                      <Text style={styles.swatchLabel}>{s.label}</Text>
                    </LinearGradient>
                  ) : (
                    <LinearGradient
                      colors={[tokens!.swatchFrom, tokens!.swatchTo]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.swatch}
                    >
                      <Text style={styles.swatchLabel}>{s.label}</Text>
                    </LinearGradient>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: t.metalDark, borderBottomColor: t.borderColor }]}>
            Ambient Lighting
          </Text>
          <OptionList
            options={LIGHT_OPTIONS}
            active={ui.ambientMode}
            onSelect={(v) => engine.selectAmbientMode(v as MetronomeState["ambientMode"])}
            metalBase={t.metalBase}
            metalLight={t.metalLight}
            textDim={t.textDim}
            btnActiveText={t.btnActiveText}
            borderColor={t.borderColor}
          />
          <View style={[styles.settingRow, { marginTop: 8, alignItems: "flex-start" }]}>
            <Text style={{ color: t.textMain, fontSize: 15, flex: 1, paddingTop: 6 }}>
              Custom Ambient Color
            </Text>
            <AmbientColorPicker
              value={ui.ambientColor}
              onChange={(hex) => engine.setAmbientColor(hex)}
              borderColor={t.borderColor}
              textMain={t.textMain}
              metalBase={t.metalBase}
              housingShadow={t.housingShadow}
            />
          </View>
          <SettingsSliderRow
            label="Glow Opacity"
            valueLabel={`${Math.round(ui.glowOpacity * 100)}%`}
            min={10}
            max={100}
            value={Math.round(ui.glowOpacity * 100)}
            onChange={(v) => engine.setGlowOpacity(v / 100)}
            metalBase={t.metalBase}
            housingShadow={t.housingShadow}
            textMain={t.textMain}
          />
        </View>

        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: t.metalDark, borderBottomColor: t.borderColor }]}>
            Audio & Haptics
          </Text>
          <OptionList
            options={SOUND_OPTIONS}
            active={ui.sound}
            onSelect={(v) => engine.selectSound(v as MetronomeState["sound"])}
            showCheck
            metalBase={t.metalBase}
            metalLight={t.metalLight}
            textDim={t.textDim}
            btnActiveText={t.btnActiveText}
            borderColor={t.borderColor}
          />
          <SettingsSliderRow
            label="Accent Volume"
            valueLabel={`${accentVol}%`}
            min={0}
            max={100}
            value={accentVol}
            onChange={(v) => engine.setState({ accentVolume: v / 100 })}
            metalBase={t.metalBase}
            housingShadow={t.housingShadow}
            textMain={t.textMain}
          />
          <SettingsSliderRow
            label="Regular Volume"
            valueLabel={`${regularVol}%`}
            min={0}
            max={100}
            value={regularVol}
            onChange={(v) => engine.setState({ regularVolume: v / 100 })}
            metalBase={t.metalBase}
            housingShadow={t.housingShadow}
            textMain={t.textMain}
          />
          <View style={[styles.settingRow, { marginTop: 16 }]}>
            <Text style={{ color: t.textMain, fontSize: 15 }}>Haptic Feedback (Vibration)</Text>
            <Toggle
              on={ui.haptics}
              onPress={() => engine.toggleHaptics()}
              metalBase={t.metalBase}
              housingShadow={t.housingShadow}
              borderColor={t.borderColor}
              btnActiveText={t.btnActiveText}
              metalDark={t.metalDark}
            />
          </View>
          <SettingsSliderRow
            label="Vibration Strength"
            valueLabel={`${hapticIntensity}%`}
            min={0}
            max={100}
            value={hapticIntensity}
            onChange={(v) => {
              engine.setState({ hapticIntensity: v / 100 });
              engine.vibrate(30);
            }}
            metalBase={t.metalBase}
            housingShadow={t.housingShadow}
            textMain={t.textMain}
          />
        </View>

        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: t.metalDark, borderBottomColor: t.borderColor }]}>
            Mechanics
          </Text>
          <SettingsSliderRow
            label="Pendulum Swing Angle"
            valueLabel={`${ui.swingAngle}°`}
            min={15}
            max={45}
            value={ui.swingAngle}
            onChange={(v) => engine.setState({ swingAngle: v })}
            metalBase={t.metalBase}
            housingShadow={t.housingShadow}
            textMain={t.textMain}
          />
          <View style={styles.settingRow}>
            <Text style={{ color: t.textMain, fontSize: 15 }}>Accent Downbeat</Text>
            <Toggle
              on={ui.accent}
              onPress={() => engine.toggleAccent()}
              metalBase={t.metalBase}
              housingShadow={t.housingShadow}
              borderColor={t.borderColor}
              btnActiveText={t.btnActiveText}
              metalDark={t.metalDark}
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={{ color: t.textMain, fontSize: 15 }}>Pendulum Motion</Text>
            <Toggle
              on={ui.motion}
              onPress={() => engine.toggleMotion()}
              metalBase={t.metalBase}
              housingShadow={t.housingShadow}
              borderColor={t.borderColor}
              btnActiveText={t.btnActiveText}
              metalDark={t.metalDark}
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={{ color: t.textMain, fontSize: 15 }}>Show Status Bar</Text>
            <Toggle
              on={ui.showStatusBar === true}
              onPress={() => engine.setState({ showStatusBar: !ui.showStatusBar })}
              metalBase={t.metalBase}
              housingShadow={t.housingShadow}
              borderColor={t.borderColor}
              btnActiveText={t.btnActiveText}
              metalDark={t.metalDark}
            />
          </View>
        </View>

        <View style={[styles.group, { marginBottom: 20 }]}>
          <Text style={[styles.groupTitle, { color: t.metalDark, borderBottomColor: t.borderColor }]}>
            Danger Zone
          </Text>
          <Pressable
            style={[styles.resetBtn, { borderColor: t.signalColor }]}
            onPress={() => engine.resetSettings()}
          >
            <Text style={{ color: t.signalColor, fontWeight: "700", fontSize: 14 }}>
              RESET ALL SETTINGS
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 16,
    borderBottomWidth: 1,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    flex: 1,
  },
  group: {
    gap: 12,
  },
  groupTitle: {
    fontSize: 11,
    letterSpacing: 3,
    textTransform: "uppercase",
    fontWeight: "700",
    borderBottomWidth: 1,
    paddingBottom: 8,
  },
  dialGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  dialBtn: {
    width: "30%",
    flexGrow: 1,
    minWidth: 90,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
  },
  optGroup: {
    gap: 10,
  },
  optBtn: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sliderRow: {
    gap: 8,
  },
  rowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  toggle: {
    width: 48,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    padding: 2,
    justifyContent: "center",
  },
  toggleKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  swatchGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  swatchWrap: {
    width: "30%",
    flexGrow: 1,
    minWidth: 90,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "transparent",
  },
  swatch: {
    height: 48,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 4,
  },
  swatchLabel: {
    backgroundColor: "rgba(0,0,0,0.7)",
    color: "#fff",
    fontSize: 9,
    fontWeight: "700",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden",
    textTransform: "uppercase",
  },
  resetBtn: {
    width: "100%",
    padding: 16,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
  },
});
