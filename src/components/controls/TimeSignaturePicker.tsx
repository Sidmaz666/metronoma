import { ChevronDown } from "lucide-react-native";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import {
  MAIN_SIGNATURES,
  MORE_SIGNATURES,
  type MetronomeEngine,
  type MetronomeState,
} from "@/engine";
import { getTokens } from "@/theme/useTheme";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
  popoverOpen: boolean;
  setPopoverOpen: (open: boolean) => void;
}

export default function TimeSignaturePicker({
  ui,
  engine,
  popoverOpen,
  setPopoverOpen,
}: Props) {
  const t = getTokens(ui.activeTheme);
  const mainSigTexts = MAIN_SIGNATURES.map((s) => s.text);
  const popoverSigActive = ui.moreActive || !mainSigTexts.includes(ui.timeSigText);

  const selectSignature = (beats: number, text: string, moreActive: boolean) => {
    engine.vibrate(10);
    engine.setTimeSignature(beats, text, moreActive);
  };

  return (
    <View>
      <View style={styles.grid}>
        {MAIN_SIGNATURES.map((sig) => {
          const active = !popoverSigActive && ui.timeSigText === sig.text;
          return (
            <Pressable
              key={sig.text}
              style={[
                styles.ctrlBtn,
                {
                  borderColor: active ? t.metalLight : t.borderColor,
                  backgroundColor: active ? t.metalBase : "rgba(0,0,0,0.4)",
                },
              ]}
              onPress={() => selectSignature(sig.beats, sig.text, false)}
            >
              <Text style={{ color: active ? t.btnActiveText : t.textDim, fontWeight: "700", fontSize: 11 }}>
                {sig.text}
              </Text>
            </Pressable>
          );
        })}

        <Pressable
          style={[
            styles.ctrlBtn,
            {
              borderColor: popoverSigActive ? t.metalLight : t.borderColor,
              backgroundColor: popoverSigActive ? t.metalBase : "rgba(0,0,0,0.4)",
              flexDirection: "row",
              gap: 2,
            },
          ]}
          onPress={() => {
            engine.vibrate(10);
            setPopoverOpen(!popoverOpen);
          }}
        >
          <Text
            style={{
              color: popoverSigActive ? t.btnActiveText : t.textDim,
              fontWeight: "700",
              fontSize: 11,
            }}
          >
            {popoverSigActive ? ui.timeSigText : "More"}
          </Text>
          <ChevronDown size={12} color={popoverSigActive ? t.btnActiveText : t.textDim} />
        </Pressable>

        <Pressable
          style={[styles.ctrlBtn, { borderColor: t.accentBtnBg, backgroundColor: "rgba(0,0,0,0.2)" }]}
          onPress={() => engine.handleTap()}
        >
          <Text style={{ color: t.accentBtnBg, fontWeight: "700", fontSize: 11 }}>Tap</Text>
        </Pressable>
      </View>

      <Modal visible={popoverOpen} transparent animationType="fade" onRequestClose={() => setPopoverOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setPopoverOpen(false)}>
          <View
            style={[
              styles.popover,
              { backgroundColor: t.housingBase, borderColor: t.metalDark },
            ]}
            onStartShouldSetResponder={() => true}
          >
            {MORE_SIGNATURES.map((sig) => (
              <Pressable
                key={sig.text}
                style={[styles.popBtn, { backgroundColor: t.housingDark, borderColor: t.borderColor }]}
                onPress={() => {
                  selectSignature(sig.beats, sig.text, true);
                  setPopoverOpen(false);
                }}
              >
                <Text style={{ color: t.textMain, fontWeight: "700", fontSize: 11 }}>{sig.text}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  ctrlBtn: {
    flexGrow: 1,
    flexBasis: "14%",
    minWidth: 44,
    paddingVertical: 10,
    paddingHorizontal: 2,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
    padding: 24,
  },
  popover: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  popBtn: {
    width: "30%",
    flexGrow: 1,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
  },
});
