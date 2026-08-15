# Metronoma

A precision metronome for Android — expressive visuals, solid timing, and deep customization. Built with **Expo / React Native** at the repository root.

Package: `com.metronoma.app` · Version **1.0.5**

---

## What it does

Metronoma keeps time with a lookahead audio scheduler (40–240 BPM) and syncs every visualizer to the same beat clock: classic pendulum, chronograph, LED orb/matrix, and nineteen Skia canvas effects. Themes, ambient lighting, sounds, haptics, and tap-tempo are all configurable and persisted on device.

---

## Features

### Timing & audio
- Lookahead scheduler for stable clicks
- BPM **40–240** with tempo labels (Largo → Prestissimo)
- **Tap tempo**
- **8** click presets: Analog, Digital, Wood, Clave, Drum, Bell, Tabla, Voice
- Separate **accent** and **regular** volumes
- Optional **accent downbeat**
- Haptic feedback with intensity control

### Time signatures
- Main: 2/4, 3/4, 4/4, 6/8
- More: 1/4, 2/2, 3/8, 5/4, 5/8, 7/8, 7/4, 9/8, 11/8, 12/8

### Visualizers
| Mode | Styles |
|------|--------|
| **Pendulum** | Classic, Neon, Baton, Fork, Bell |
| **Chronograph** | Classic, Minimal, Radar |
| **LED** | Orb, Matrix |
| **Canvas** | Sine, Pulse, Equalizer, Cardio, Waves, March, Cymatics, Bounce, Rain, Candle, Bubbles, Warp, Orbit, Burst, Spiral, Hearts, Stars, Dust, Ripple |

### Look & feel
- **15** material themes + **Random**
- Ambient lighting: Pulse, RGB, Static, Off — custom color + glow opacity
- Pendulum swing angle and motion toggle
- Immersive fullscreen by default (no status bar); optional **Show Status Bar** in Settings
- Screen stays awake **only while playing** (released on pause/stop)
- Safe areas kept for camera cutout / home gesture even when bars are hidden

### Persistence
Settings save under AsyncStorage key `precisionMetronome`.

---

## Install the APK

Download **metronoma-1.0.5.apk** from [GitHub Releases](https://github.com/Sidmaz666/metronoma/releases).

Sideload on Android (USB debugging):

```bash
adb install -r metronoma-1.0.5.apk
```

Or copy the file to the phone and open it (allow install from unknown sources if prompted).

> Release builds currently use the Android **debug keystore** for local distribution. For Play Store upload, generate your own upload keystore and wire it in `android/app/build.gradle`.

---

## Develop

Requires Node, JDK 17, and Android SDK (see `AGENTS.md` for this machine’s `D:\Personal` paths).

```bash
npm install
npm start                 # Metro
npm run android           # debug install / launch
npm test
npm run typecheck
npm run generate:sounds   # regenerate click WAVs
npm run generate:icons    # icons + splash + adaptive assets
```

Release APK:

```bash
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=armeabi-v7a,arm64-v8a,x86_64
# → android/app/build/outputs/apk/release/app-release.apk
```

---

## Project layout

```text
metronoma-app/
  App.tsx, app.json          # Expo entry / config
  src/                       # engine, UI, theme
  assets/                    # icons, sounds, splash
  android/                   # native Android project
  public/                    # reference.html + icon sources
  _reference/web/            # archived Next.js (behavior reference only)
  store/                     # APK + Play Store screenshots
  docs/                      # conversion audit & docs
  AGENTS.md                  # agent / contributor mission rules
```

Path alias: `@/*` → `src/*`.

---

## Docs

| File | Purpose |
|------|---------|
| [`docs/AUDIT_CONVERSION.md`](docs/AUDIT_CONVERSION.md) | Living web → Expo conversion checklist |
| [`AGENTS.md`](AGENTS.md) | Repo mission, tooling, feature inventory for contributors / agents |

Behavioral source of truth for parity work: `_reference/web/` and `public/reference.html`.

---

## License

See [`LICENSE`](LICENSE).
