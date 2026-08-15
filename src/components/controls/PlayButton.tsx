import { Pause, Play } from "lucide-react-native";
import { Pressable, StyleSheet } from "react-native";
import type { MetronomeEngine, MetronomeState } from "@/engine";
import { getTokens } from "@/theme/useTheme";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
}

export default function PlayButton({ ui, engine }: Props) {
  const t = getTokens(ui.activeTheme);

  return (
    <Pressable
      style={[
        styles.btn,
        {
          backgroundColor: ui.isPlaying ? t.metalBase : t.accentBtnBg,
          borderColor: t.housingShadow,
          shadowColor: t.accentBtnBg,
          shadowOpacity: 0.55,
          shadowRadius: 16,
          elevation: 8,
        },
      ]}
      onPress={() => engine.togglePlay()}
      accessibilityLabel={ui.isPlaying ? "Pause" : "Play"}
    >
      {ui.isPlaying ? (
        <Pause size={26} color={t.accentBtnText} />
      ) : (
        <Play size={26} color={t.accentBtnText} fill={t.accentBtnText} style={{ marginLeft: 3 }} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
});
