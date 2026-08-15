# Metronoma — React Native Expo (root)

## Mission

- This repo **is** the Expo React Native app at the **repository root** (no `mobile/` nest, no Next.js runtime).
- **Behavioral source of truth:** `_reference/web/` (former Next.js port) and `public/reference.html`. Match UI, features, timing, themes, and animations **1:1** — no feature drops.
- Living conversion checklist: **`docs/AUDIT_CONVERSION.md`** — update it whenever work lands.
- Native modules allowed where needed (audio, Skia, haptics, speech, storage).
- **Every file under 1000 lines.** Prefer `src/` for app code.
- `CLAUDE.md` is `@AGENTS.md`.

## Tooling (`D:\Personal` only for SDKs)

- `JAVA_HOME=D:\Personal\jdk-17.0.15` (preferred; JDK 25 may break AGP)
- `ANDROID_HOME` / `ANDROID_SDK_ROOT=D:\Personal\AndroidSDK`
- `ANDROID_AVD_HOME=D:\Personal\AndroidAVD` — AVD: `Metronoma_API35`
- Helper: `D:\Personal\set-android-env.ps1`
- Dev only unless asked: **do not** require production/release builds for day-to-day work.

## Layout

```
metronoma-app/                 # Expo app root
  App.tsx / index.ts / app.json
  src/                         # engine, components, theme
  assets/                      # icons (from public/icons), sounds, splash
  public/                      # reference.html + original icons (source assets)
  android/                     # native project (prebuild / expo run)
  store/                       # release APK + Play Store screenshots
  docs/                        # AUDIT_CONVERSION.md + docs index
  _reference/web/              # archived Next.js (behavior reference only — not run)
  README.md                    # product overview & features
  AGENTS.md
```

- Path alias `@/*` → `src/*`.
- App icons / splash: `npm run generate:icons` writes Expo `assets/*` + syncs `public/icons/`.

## Commands

```bash
npm start                 # expo start (dev Metro)
npm run android           # install/launch debug on emulator/device (dev)
npm test                  # Jest
npm run typecheck         # tsc --noEmit
npm run generate:sounds   # regenerate click WAVs
npm run generate:icons    # brand icons + splash + adaptive assets
```

Emulator (slow machine tips): prefer already-booted AVD; `adb reverse tcp:8081 tcp:8081`; keep Metro warm; avoid `--clear` unless needed; use host GPU.  
Tune/restart AVD: `powershell -ExecutionPolicy Bypass -File scripts/tune-emulator.ps1`  
(Pixel **4** flat bezel — no punch-hole; 1080×1920@320; ANGLE GPU; audio on).

## Feature inventory (nothing may be dropped)

From `_reference/web/components/metronome/engine/types.ts` / `src/engine/types.ts`:

- Lookahead scheduler; **8** sounds; accent/regular volumes; haptics
- Pendulum (**5** styles), chronograph (**3**), LED (**2**), **19** canvas effects
- Tap tempo; 40–240 BPM; Largo→Prestissimo; signatures main + More
- Settings: visualizers, themes (**15** + Random), ambient, motion, swing, volumes, status bar, reset
- Persistence: `precisionMetronome` (AsyncStorage)
- Screen stays awake only while playing (`expo-keep-awake`)

## Rules

- Read `docs/AUDIT_CONVERSION.md` before architecture changes.
- Invert engine DOM mutation → beat phase pushed into Reanimated / Skia.
- Prefer `expo-audio` (not `expo-av` on New Arch), Skia, Reanimated, expo-haptics, expo-speech.
- Match Next/_reference animations and layouts toe-to-toe before claiming done.
- Validate: typecheck, Jest, emulator UI screenshots — document in the audit.
