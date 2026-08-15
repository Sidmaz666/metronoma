import { Settings } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getTempoMarking, type MetronomeState } from "@/engine";
import { getTokens } from "@/theme/useTheme";

interface Props {
  ui: MetronomeState;
  onOpenSettings: () => void;
  tick?: boolean;
  accentBeat?: boolean;
}

export default function BpmDisplay({ ui, onOpenSettings, tick, accentBeat }: Props) {
  const t = getTokens(ui.activeTheme);
  const bpmColor = tick
    ? accentBeat
      ? t.signalColor
      : "#ffffff"
    : t.metalLight;

  return (
    <View
      style={[
        styles.block,
        {
          backgroundColor: t.housingShadow,
          borderColor: t.borderColor,
        },
      ]}
    >
      <Pressable
        style={[styles.settingsBtn, { borderColor: t.borderColor }]}
        onPress={onOpenSettings}
        accessibilityLabel="Settings"
      >
        <Settings size={16} color={t.textDim} />
      </Pressable>

      <Text style={[styles.bpmValue, { color: bpmColor }]}>{ui.bpm}</Text>
      <Text style={[styles.bpmLabel, { color: t.metalDark }]}>BEATS / MIN</Text>
      <Text style={[styles.bpmMarking, { color: t.metalBase }]}>{getTempoMarking(ui.bpm)}</Text>

      <View style={[styles.timeSig, { borderColor: t.borderColor, backgroundColor: "rgba(0,0,0,0.3)" }]}>
        <Text style={[styles.timeSigText, { color: t.metalBase }]}>{ui.timeSigText}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    marginHorizontal: 16,
    marginTop: 12,
    paddingVertical: 14,
    paddingHorizontal: 64,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsBtn: {
    position: "absolute",
    left: 10,
    top: "50%",
    marginTop: -18,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  bpmValue: {
    fontSize: 56,
    fontWeight: "900",
    lineHeight: 60,
  },
  bpmLabel: {
    fontSize: 10,
    letterSpacing: 3,
    fontWeight: "700",
    marginTop: 6,
  },
  bpmMarking: {
    fontSize: 14,
    fontStyle: "italic",
    marginTop: 2,
  },
  timeSig: {
    position: "absolute",
    right: 10,
    top: "50%",
    marginTop: -14,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  timeSigText: {
    fontSize: 18,
    fontWeight: "700",
  },
});
