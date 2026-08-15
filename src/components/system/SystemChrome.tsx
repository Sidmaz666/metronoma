import { NavigationBar, setVisibilityAsync } from "expo-navigation-bar";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";
import { Platform, StatusBar as RNStatusBar } from "react-native";

/**
 * Immersive chrome: hide status / nav bars when `showStatusBar` is false (product default).
 * Safe-area insets still apply for camera cutout + gesture home indicator.
 */
export function useSystemChrome(showStatusBar: boolean, housingColor: string) {
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(housingColor);
  }, [housingColor]);

  useEffect(() => {
    const immersive = !showStatusBar;

    RNStatusBar.setHidden(immersive, "fade");
    if (Platform.OS === "android") {
      RNStatusBar.setTranslucent(true);
      RNStatusBar.setBackgroundColor("transparent", true);
      try {
        NavigationBar.setHidden(immersive);
      } catch {
        void setVisibilityAsync(immersive ? "hidden" : "visible").catch(() => {});
      }
    }

    return () => {
      RNStatusBar.setHidden(false, "fade");
      if (Platform.OS === "android") {
        try {
          NavigationBar.setHidden(false);
        } catch {
          /* ignore */
        }
      }
    };
  }, [showStatusBar]);

  return <StatusBar style="light" hidden={!showStatusBar} />;
}
