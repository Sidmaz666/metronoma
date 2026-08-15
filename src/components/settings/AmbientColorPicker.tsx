import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Slider from "@react-native-community/slider";

interface Props {
  value: string;
  onChange: (hex: string) => void;
  borderColor: string;
  textMain: string;
  metalBase: string;
  housingShadow: string;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const raw = hex.replace("#", "");
  if (raw.length < 6) return { r: 205, g: 127, b: 50 };
  return {
    r: parseInt(raw.slice(0, 2), 16) || 0,
    g: parseInt(raw.slice(2, 4), 16) || 0,
    b: parseInt(raw.slice(4, 6), 16) || 0,
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const h = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}

/** RGB → HSV (h 0–360, s/v 0–1). */
function rgbToHsv(r: number, g: number, b: number) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

function hsvToRgb(h: number, s: number, v: number) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (h < 60) [rp, gp, bp] = [c, x, 0];
  else if (h < 120) [rp, gp, bp] = [x, c, 0];
  else if (h < 180) [rp, gp, bp] = [0, c, x];
  else if (h < 240) [rp, gp, bp] = [0, x, c];
  else if (h < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  return {
    r: (rp + m) * 255,
    g: (gp + m) * 255,
    b: (bp + m) * 255,
  };
}

const PRESETS = [
  "#cd7f32",
  "#d32f2f",
  "#00ff00",
  "#00aaff",
  "#ff00ff",
  "#ff8800",
  "#ffffff",
  "#00ffff",
];

/**
 * Native stand-in for web `<input type="color">`: swatch + expand panel
 * with hue/sat/value sliders, presets, and hex field.
 */
export default function AmbientColorPicker({
  value,
  onChange,
  borderColor,
  textMain,
  metalBase,
  housingShadow,
}: Props) {
  const [open, setOpen] = useState(false);
  const hex = /^#[0-9A-Fa-f]{6}$/.test(value) ? value : "#cd7f32";
  const rgb = useMemo(() => hexToRgb(hex), [hex]);
  const hsv = useMemo(() => rgbToHsv(rgb.r, rgb.g, rgb.b), [rgb]);

  const commitHsv = (h: number, s: number, v: number) => {
    const next = hsvToRgb(h, s, v);
    onChange(rgbToHex(next.r, next.g, next.b));
  };

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Custom ambient color"
        onPress={() => setOpen((o) => !o)}
        style={[
          styles.swatchBtn,
          {
            borderColor: metalBase,
            backgroundColor: hex,
            shadowColor: hex,
          },
        ]}
      />
      {open && (
        <View
          style={[
            styles.panel,
            { borderColor, backgroundColor: housingShadow },
          ]}
        >
          <View style={styles.presets}>
            {PRESETS.map((c) => (
              <Pressable
                key={c}
                onPress={() => onChange(c)}
                style={[
                  styles.preset,
                  {
                    backgroundColor: c,
                    borderColor: c.toLowerCase() === hex.toLowerCase() ? metalBase : borderColor,
                  },
                ]}
              />
            ))}
          </View>
          <Text style={[styles.label, { color: textMain }]}>Hue</Text>
          <Slider
            minimumValue={0}
            maximumValue={360}
            step={1}
            value={hsv.h}
            onValueChange={(h) => commitHsv(h, hsv.s, hsv.v)}
            minimumTrackTintColor={metalBase}
            maximumTrackTintColor={borderColor}
            thumbTintColor={metalBase}
          />
          <Text style={[styles.label, { color: textMain }]}>Saturation</Text>
          <Slider
            minimumValue={0}
            maximumValue={1}
            step={0.01}
            value={hsv.s}
            onValueChange={(s) => commitHsv(hsv.h, s, hsv.v)}
            minimumTrackTintColor={metalBase}
            maximumTrackTintColor={borderColor}
            thumbTintColor={metalBase}
          />
          <Text style={[styles.label, { color: textMain }]}>Brightness</Text>
          <Slider
            minimumValue={0.05}
            maximumValue={1}
            step={0.01}
            value={hsv.v}
            onValueChange={(v) => commitHsv(hsv.h, hsv.s, v)}
            minimumTrackTintColor={metalBase}
            maximumTrackTintColor={borderColor}
            thumbTintColor={metalBase}
          />
          <TextInput
            style={[styles.hex, { borderColor, color: textMain }]}
            value={hex}
            onChangeText={(text) => {
              if (/^#[0-9A-Fa-f]{0,6}$/.test(text)) onChange(text);
            }}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={7}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "flex-end",
    gap: 8,
    flexShrink: 1,
  },
  swatchBtn: {
    width: 48,
    height: 32,
    borderRadius: 6,
    borderWidth: 2,
    elevation: 4,
    shadowOpacity: 0.55,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  panel: {
    width: 220,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  presets: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  preset: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 4,
  },
  hex: {
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 13,
    fontFamily: "monospace",
  },
});
