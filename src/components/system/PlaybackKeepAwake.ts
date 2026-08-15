import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { useEffect } from "react";

/** Distinct tag so Expo Go / other keep-awake users do not steal our lock. */
export const PLAYBACK_KEEP_AWAKE_TAG = "metronoma-playing";

/**
 * Hold FLAG_KEEP_SCREEN_ON only while the metronome is playing.
 * Pause / stop / unmount releases the lock so the device can sleep again.
 * Guards the activate/deactivate race if play is toggled before the async
 * activate settles.
 */
export function usePlaybackKeepAwake(isPlaying: boolean): void {
  useEffect(() => {
    if (!isPlaying) return;

    let cancelled = false;
    void activateKeepAwakeAsync(PLAYBACK_KEEP_AWAKE_TAG)
      .then(() => {
        if (cancelled) deactivateKeepAwake(PLAYBACK_KEEP_AWAKE_TAG);
      })
      .catch(() => {
        /* native module unavailable in some hosts */
      });

    return () => {
      cancelled = true;
      try {
        deactivateKeepAwake(PLAYBACK_KEEP_AWAKE_TAG);
      } catch {
        /* ignore */
      }
    };
  }, [isPlaying]);
}
