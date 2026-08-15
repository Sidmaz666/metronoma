import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";
import * as Speech from "expo-speech";
import type { MetronomeState, SoundPreset } from "./types";

const SAMPLE_LATENCY = 0.04;

type SamplePreset = Exclude<SoundPreset, "voice">;
type AssetSource = number;

const SOUND_SOURCES: Record<SamplePreset, { accent: AssetSource; regular: AssetSource }> = {
  analog: {
    accent: require("../../assets/sounds/analog-accent.wav"),
    regular: require("../../assets/sounds/analog-regular.wav"),
  },
  digital: {
    accent: require("../../assets/sounds/digital-accent.wav"),
    regular: require("../../assets/sounds/digital-regular.wav"),
  },
  wood: {
    accent: require("../../assets/sounds/wood-accent.wav"),
    regular: require("../../assets/sounds/wood-regular.wav"),
  },
  clave: {
    accent: require("../../assets/sounds/clave-accent.wav"),
    regular: require("../../assets/sounds/clave-regular.wav"),
  },
  drum: {
    accent: require("../../assets/sounds/drum-accent.wav"),
    regular: require("../../assets/sounds/drum-regular.wav"),
  },
  bell: {
    accent: require("../../assets/sounds/bell-accent.wav"),
    regular: require("../../assets/sounds/bell-regular.wav"),
  },
  tabla: {
    accent: require("../../assets/sounds/tabla-accent.wav"),
    regular: require("../../assets/sounds/tabla-regular.wav"),
  },
};

/**
 * Native audio backend: preloaded WAV clicks via expo-audio + expo-speech for voice.
 * Clock is performance.now()/1000 based (no Web Audio context).
 */
export class AudioEngine {
  private ready = false;
  private clockOrigin = 0;
  private sounds: Partial<Record<SamplePreset, { accent: AudioPlayer; regular: AudioPlayer }>> = {};

  async init(): Promise<void> {
    if (this.ready) return;

    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: "duckOthers",
    });

    const presets = Object.keys(SOUND_SOURCES) as SamplePreset[];
    for (const preset of presets) {
      const src = SOUND_SOURCES[preset];
      this.sounds[preset] = {
        accent: createAudioPlayer(src.accent),
        regular: createAudioPlayer(src.regular),
      };
    }

    this.clockOrigin = performance.now() / 1000;
    this.ready = true;
  }

  get currentTime(): number {
    return performance.now() / 1000 - this.clockOrigin;
  }

  /** Speaker-ish position: currentTime minus a small fixed latency estimate. */
  get audibleTime(): number {
    return this.currentTime - SAMPLE_LATENCY;
  }

  resetClock(): void {
    this.clockOrigin = performance.now() / 1000;
  }

  stopVoice(): void {
    Speech.stop();
  }

  playClick(state: MetronomeState, time: number, isAccent: boolean, beatNumber: number): void {
    const delayMs = Math.max(0, (time - this.audibleTime) * 1000);

    if (state.sound === "voice") {
      setTimeout(() => {
        Speech.speak(String(beatNumber + 1), {
          rate: 1.5,
          pitch: isAccent ? 1.2 : 1.0,
        });
      }, delayMs);
      return;
    }

    const preset = state.sound as SamplePreset;
    const pair = this.sounds[preset];
    if (!pair) return;

    const volume = isAccent ? state.accentVolume : state.regularVolume;
    const player = isAccent ? pair.accent : pair.regular;

    setTimeout(() => {
      try {
        player.volume = Math.max(0, Math.min(1, volume));
        player.seekTo(0);
        player.play();
      } catch {
        // ignore playback failures
      }
    }, delayMs);
  }

  dispose(): void {
    for (const pair of Object.values(this.sounds)) {
      if (!pair) continue;
      try {
        pair.accent.release();
        pair.regular.release();
      } catch {
        // ignore
      }
    }
    this.sounds = {};
    this.ready = false;
  }
}
