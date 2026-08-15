import Slider from "@react-native-community/slider";
import { StyleSheet, Text, View } from "react-native";
import type { MetronomeEngine, MetronomeState } from "@/engine";
import { getTokens } from "@/theme/useTheme";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
}

export default function TempoSlider({ ui, engine }: Props) {
  const t = getTokens(ui.activeTheme);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: t.textDim }]}>40 Largo</Text>
        <Text style={[styles.label, { color: t.textDim }]}>240 Presto</Text>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={40}
        maximumValue={240}
        step={1}
        value={ui.bpm}
        minimumTrackTintColor={t.metalBase}
        maximumTrackTintColor={t.housingShadow}
        thumbTintColor={t.metalLight}
        onValueChange={(v) => engine.setState({ bpm: Math.round(v) })}
        accessibilityLabel="Tempo"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    marginBottom: 4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    fontSize: 10,
    letterSpacing: 2,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  slider: {
    width: "100%",
    height: 36,
  },
});
