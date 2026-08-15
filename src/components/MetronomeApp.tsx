import { useEffect, useState, useSyncExternalStore } from "react";
import { Dimensions, Modal, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MetronomeEngine } from "@/engine";
import { getTokens } from "@/theme/useTheme";
import SettingsPanel from "@/components/settings/SettingsPanel";
import HousingBeatFlash from "@/components/stage/HousingBeatFlash";
import { usePlaybackKeepAwake } from "@/components/system/PlaybackKeepAwake";
import { useSystemChrome } from "@/components/system/SystemChrome";
import MainView from "@/components/view/MainView";
import { getScreenCornerRadius } from "@/utils/screenShape";

export default function MetronomeApp() {
  const [engine] = useState(() => new MetronomeEngine());
  const ui = useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot);
  const insets = useSafeAreaInsets();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [tick, setTick] = useState(false);
  const [accentBeat, setAccentBeat] = useState(false);
  const [ambientActive, setAmbientActive] = useState(false);
  const [rgbHue, setRgbHue] = useState(0);
  const [cornerRadius, setCornerRadius] = useState(() => {
    const { width, height } = Dimensions.get("window");
    return getScreenCornerRadius(width, height);
  });

  const tokens = getTokens(ui.activeTheme);

  useEffect(() => {
    const sync = () => {
      const { width, height } = Dimensions.get("window");
      setCornerRadius(getScreenCornerRadius(width, height));
    };
    const sub = Dimensions.addEventListener("change", sync);
    return () => sub.remove();
  }, []);
  const showStatusBar = ui.showStatusBar === true;
  const statusBarEl = useSystemChrome(showStatusBar, tokens.housingBase);
  usePlaybackKeepAwake(ui.isPlaying);

  useEffect(() => {
    void engine.attach();
    return () => engine.detach();
  }, [engine]);

  useEffect(() => {
    return engine.subscribeVisual((frame) => {
      if (!frame.isPlaying) {
        setTick(false);
        setAccentBeat(false);
        setAmbientActive(false);
        return;
      }
      if (frame.newBeat) {
        setTick(true);
        setAccentBeat(ui.accent && frame.exactBeatIndex === 0);
        if (ui.ambientMode === "pulse") setAmbientActive(true);
      } else if (frame.beatPhase > 0.1) {
        setTick(false);
        setAccentBeat(false);
        setAmbientActive(false);
      }
    });
  }, [engine, ui.accent, ui.ambientMode]);

  useEffect(() => {
    if (ui.ambientMode !== "rgb" || !ui.isPlaying) return;
    let id = 0;
    const loop = () => {
      setRgbHue((Date.now() / 30) % 360);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [ui.ambientMode, ui.isPlaying]);

  const openSettings = () => {
    engine.vibrate(10);
    setSettingsOpen(true);
  };

  const closeSettings = () => {
    engine.vibrate(10);
    setSettingsOpen(false);
  };

  const ambientColor = (() => {
    const hex = ui.ambientColor || "#cd7f32";
    const r = parseInt(hex.slice(1, 3), 16) || 205;
    const g = parseInt(hex.slice(3, 5), 16) || 127;
    const b = parseInt(hex.slice(5, 7), 16) || 50;
    const a = ui.ambientMode === "off" ? 0 : ui.glowOpacity;
    if (ui.ambientMode === "rgb") {
      return `hsla(${rgbHue}, 80%, 50%, ${a})`;
    }
    if (ui.ambientMode === "pulse") {
      return `rgba(${r}, ${g}, ${b}, ${ambientActive ? a : a * 0.15})`;
    }
    if (ui.ambientMode === "static") return `rgba(${r}, ${g}, ${b}, ${a})`;
    return "transparent";
  })();

  const ambientRgba = (() => {
    const hex = (ui.ambientColor || "#cd7f32").replace("#", "");
    if (hex.length < 6) return "rgba(205,127,50,0.45)";
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return `rgba(${r},${g},${b},0.55)`;
  })();

  return (
    <View style={[styles.root, { backgroundColor: tokens.housingBase }]}>
      {statusBarEl}
      {/* Full-bleed ambient wash */}
      <View
        pointerEvents="none"
        style={[styles.ambient, { backgroundColor: ambientColor }]}
      />
      {/* Beat pulse on the REAL screen edges (viewport), not an inner card */}
      <HousingBeatFlash
        tick={tick}
        accentBeat={accentBeat}
        borderColor={tokens.metalLight}
        accentColor={tokens.signalColor}
        ambientColor={ambientRgba}
        enabled={ui.ambientMode === "pulse" && ui.isPlaying}
        cornerRadius={cornerRadius}
      />

      {/* Content: top pad for camera only; bottom pad lives inside controls so no footer gap */}
      <View
        style={[
          styles.shell,
          {
            backgroundColor: tokens.housingBase,
            paddingTop: insets.top,
          },
        ]}
      >
        <MainView
          ui={ui}
          engine={engine}
          onOpenSettings={openSettings}
          popoverOpen={popoverOpen}
          setPopoverOpen={setPopoverOpen}
          tick={tick}
          accentBeat={accentBeat}
          bottomInset={Math.max(insets.bottom, 8)}
        />
      </View>

      <Modal
        visible={settingsOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={closeSettings}
        statusBarTranslucent
      >
        <View
          style={[
            styles.root,
            {
              backgroundColor: tokens.housingBase,
              paddingTop: insets.top,
              paddingBottom: Math.max(insets.bottom, 8),
            },
          ]}
        >
          {statusBarEl}
          <SettingsPanel ui={ui} engine={engine} onCloseSettings={closeSettings} />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  ambient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  shell: {
    flex: 1,
    overflow: "hidden",
    zIndex: 1,
  },
});
