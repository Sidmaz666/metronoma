import { useCallback } from "react";
import { LogBox, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ReduceMotion, ReducedMotionConfig } from "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as SplashScreen from "expo-splash-screen";
import MetronomeApp from "@/components/MetronomeApp";

LogBox.ignoreLogs([
  "[Reanimated] Reduced motion",
  "Open debugger to view warnings",
]);

SplashScreen.preventAutoHideAsync().catch(() => {
  /* already hidden / not available in some hosts */
});

export default function App() {
  const onLayoutRootView = useCallback(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <GestureHandlerRootView style={styles.root} onLayout={onLayoutRootView}>
      {/* Metronome beat/swing must always animate (emulator often sets animator scale 0). */}
      <ReducedMotionConfig mode={ReduceMotion.Never} />
      <SafeAreaProvider>
        <MetronomeApp />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#080605",
  },
});
