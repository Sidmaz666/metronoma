# Metronoma — Web → React Native Expo Conversion Audit

Living document. Update checklists as work lands.  
**Started:** 2026-08-13  
**Source of truth (behavior):** `_reference/web/` (archived Next.js) + `public/reference.html`  
**App (runtime):** Expo React Native at **repository root** (`App.tsx`, `src/`, `android/`) — **no Next.js runtime**, no `mobile/` nest  
**Icons:** `public/icons/` → copied into `assets/`  
**Tooling root:** `D:\Personal` only for SDK / emulator / JDK installs  
**Dev policy:** prefer `npm start` / `npm run android` (Metro + debug). Avoid release/production builds unless explicitly requested.  
**Audit home:** this file lives under `docs/` (`docs/AUDIT_CONVERSION.md`).

---

## 1. Executive summary

Metronoma was a client-only Next.js metronome; it is now an **Expo app at repo root**. Behavioral reference remains `_reference/web/` + `public/reference.html`. Match UI, animations (pendulum/chrono/LED), 19 canvas effects, themes, and timing **toe-to-toe**.

| Area | Web today | Native target | Risk |
|------|-----------|---------------|------|
| Timing / audio | `AudioContext` lookahead | `expo-audio` / samples or WebAudio-like native graph | Critical |
| Canvas effects (19) | Canvas 2D | `@shopify/react-native-skia` | High |
| Pendulum / Chrono / LED | DOM + CSS transforms | Reanimated + Views | Medium |
| Themes (15 + Random) | `body[data-theme]` CSS vars | Theme token objects + StyleSheet | Medium–High |
| Haptics | `navigator.vibrate(ms)` | `expo-haptics` | Medium |
| Voice count | `speechSynthesis` | `expo-speech` | Medium |
| Persistence | `localStorage` | AsyncStorage (`precisionMetronome`) | Low |
| Fonts / icons | `next/font` + lucide | `expo-font` + lucide-react-native | Low |

---

## 2. Current web codebase map

### 2.1 App routes

| File | Purpose |
|------|---------|
| `app/layout.tsx` | Root layout, Google fonts via `next/font`, viewport |
| `app/page.tsx` | Renders `<MetronomeApp />` |
| `app/globals.css` | Bespoke UI CSS + theme tokens |
| `app/manifest.ts` | PWA manifest |
| `app/robots.ts` / `app/sitemap.ts` | SEO |

### 2.2 Components

| File | Purpose |
|------|---------|
| `components/MetronomeApp.tsx` | Root shell: engine, theme on `body`, keyboard, popover, views |
| `components/metronome/engine/MetronomeEngine.ts` | State store, scheduler, visual loop, persistence API |
| `components/metronome/engine/audio.ts` | Web Audio synthesis + audible clock / latency |
| `components/metronome/engine/haptics.ts` | `navigator.vibrate` |
| `components/metronome/engine/tempo.ts` | BPM → Italian marking |
| `components/metronome/engine/types.ts` | Types, defaults, signatures, canvas styles, themes |
| `components/metronome/engine/canvas/*` | CanvasEngine + math/particle effects |
| `components/metronome/icons.ts` | lucide icons for canvas styles |
| `components/view/MainView.tsx` | Housing: BPM + stage + controls |
| `components/view/SettingsView.tsx` | Settings aside |
| `components/bpm/BpmDisplay.tsx` | BPM / marking / time-sig / settings |
| `components/controls/*` | Tempo slider, TS picker, play |
| `components/stage/*` | Pendulum, Chrono, LED, VisualizerStage |
| `components/settings/*` | Full settings UI primitives |
| `components/debug/SyncDebug.tsx` | `?dbg=1` A/V sync overlay |

### 2.3 Approx. line counts

| File | Lines |
|------|------:|
| `public/reference.html` | ~1966 |
| `MetronomeEngine.ts` | ~543 |
| `canvas/particles.ts` | ~451 |
| `app/globals.css` | ~443 |
| `audio.ts` | ~351 |
| `canvas/effects.ts` | ~288 |
| `SettingsPanel.tsx` | ~270 |
| **app + components total** | **~3612** |

### 2.4 Architecture (web)

```
app/page.tsx
  └── MetronomeApp (MetronomeEngine singleton)
        ├── useSyncExternalStore → MetronomeState
        ├── attach()/detach() → canvas + resize + loadSettings
        ├── body[data-theme] ← activeTheme
        ├── MainView → BpmDisplay | VisualizerStage | ControlsPanel
        └── SettingsView → SettingsPanel
```

- Engine owns mutable state + immutable snapshot for React.
- Audio: `setTimeout` lookahead (25 ms) schedules notes 0.1 s ahead.
- Visuals: `requestAnimationFrame` driven by `audio.audibleTime`.
- Settings persist to `localStorage["precisionMetronome"]` (not `isPlaying`).

---

## 3. Feature inventory (must ship — nothing dropped)

Authoritative enums: `components/metronome/engine/types.ts`.

### 3.1 Sound presets (`SoundPreset`)

`analog` | `digital` | `wood` | `clave` | `drum` | `bell` | `tabla` | `voice`

Labels (UI): Analog Tick, Digital Beep, Wood Block, Clave, Drum Kit, Tibetan Bell, Indian Tabla, Voice Count

### 3.2 Visualizers

| Type | Styles |
|------|--------|
| `pendulum` | classic, neon, baton, fork, bell |
| `chrono` | classic, minimal, radar |
| `led` | orb, matrix |
| `canvas` | see `CANVAS_STYLES` below |

### 3.3 Canvas styles (`CANVAS_STYLES`)

Sine, Pulse, Equalizer, Cardio, Waves, March, Cymatics, Bounce, Rain, Candle, Bubbles, Warp, Orbit, Burst, Spiral, Hearts, Stars, Dust, Ripple

### 3.4 Themes (`THEMES` + Random)

walnut, cyberpunk, bubblegum, blueprint, obsidian, carbon, aurora, terracotta, mint, metal, rust, galaxy, bunker, synth, retro  
(+ UI “Random” → resolves to concrete `activeTheme`)

### 3.5 Ambient

`pulse` | `rgb` | `static` | `off` — custom color (default `#cd7f32`), glow opacity

### 3.6 Time signatures

- Main: 2/4, 3/4, 4/4, 6/8  
- More: 1/4, 2/2, 3/8, 5/4, 5/8, 7/8, 7/4, 9/8, 11/8, 12/8

### 3.7 Tempo & markings

- Range: **40–240** BPM (default 120)  
- Markings: Largo → Adagio → Andante → Moderato → Allegro → Presto → Prestissimo  
- Tap tempo: last ≤4 taps, 2 s gap reset

### 3.8 Mechanics

| Control | Default / range |
|---------|-----------------|
| Accent volume | 0.8 (0–1) |
| Regular volume | 0.5 (0–1) |
| Accent downbeat | true |
| Pendulum motion | true |
| Haptics | true |
| Haptic intensity | 1 (0–1) |
| Swing angle | 35° (15–45) |

### 3.9 Defaults (`DEFAULT_STATE`)

visualizer `pendulum`, styles classic/orb, canvas `Sine`, ambient `pulse`, theme `random` / activeTheme `walnut`

---

## 4. Web-only APIs → Expo / native mapping

| Web API | Use | Native mapping |
|---------|-----|----------------|
| `AudioContext` + oscillators / filters / buffers | Click synthesis + scheduling | Pre-rendered WAVs + `expo-audio` **or** `react-native-audio-api` / similar; keep lookahead scheduler on JS clock calibrated to audio |
| `getOutputTimestamp` / latency | A/V sync | Platform latency estimate + shared beat clock; validate on device |
| `speechSynthesis` | Voice preset | `expo-speech` |
| Canvas 2D | 19 effects | `@shopify/react-native-skia` |
| `requestAnimationFrame` | Visual loops | Reanimated / Skia clock |
| `navigator.vibrate` | Haptics | `expo-haptics` (map intensity → impact style) |
| DOM query / classList / transform | Mechanical visualizers | React state + Reanimated shared values |
| `document.body.dataset.theme` | Themes | ThemeProvider + token map (mirror CSS vars) |
| `getComputedStyle` CSS vars | Canvas colors | Pass theme colors into Skia engine |
| `localStorage` | Settings | `@react-native-async-storage/async-storage` |
| `window.confirm` / reload | Reset | `Alert.alert` + in-memory reset |
| Resize / layout | Canvas + popover | `onLayout` / `Dimensions` |
| Keyboard Space / Esc | Desktop | Optional on mobile |
| `next/font` | Display / mono / theme fonts | `expo-font` + `@expo-google-fonts/*` |
| lucide-react | Icons | `lucide-react-native` |
| PWA manifest | Installable web | Expo `app.json` / splash / icons |
| CSS ambient / housing textures | Atmosphere | LinearGradient / Skia / approximate |

---

## 5. Theme tokens to port

Key CSS custom properties (from `app/globals.css`):

`--bg-room`, `--housing-base/light/dark/shadow`, `--housing-texture`, `--metal-base/light/dark/shadow`, `--signal-color`, `--signal-glow`, `--text-main`, `--text-dim`, `--btn-active-text`, `--accent-btn-bg/text`, `--border-color`, `--ambient-color`, `--btn-glow`, `--font-display`, `--font-mono`

Theme-specific fonts (web): metal→Oswald, rust→Special Elite, galaxy→Cinzel, bunker→Share Tech Mono, synth→Audiowave/Audiowide, retro→VT323; several → JetBrains Mono / Playfair Display.

**Native approach:** export a `themes.ts` record of token objects; wrap app in `ThemeProvider`; Skia/visuals read tokens from context (no `body` attribute).

---

## 6. Root Expo layout (current)

```
metronoma-app/            # Expo app root
  App.tsx / index.ts / app.json / babel.config.js
  src/
    engine/               # MetronomeEngine, audio (expo-audio), haptics, canvas Skia
    theme/
    components/
      bpm/
      controls/
      stage/
      settings/
      view/
    storage/
  assets/
  store/screenshots/      # Play / App Store captures
  app.json
  package.json
  AUDIT notes → docs/AUDIT_CONVERSION.md
```

Rules:

- Files &lt; 1000 lines  
- Prefer sharing pure TS (`types`, `tempo`, theme token values) via copy-first, then optional extract to `shared/` if drift hurts  
- Invert engine: **push beat phase out** (no `getElementById`)

---

## 7. Conversion phases & checklist

### Phase 0 — Tooling (`D:\Personal`)

- [x] JDK 25: `D:\Personal\jdk-25.0.1.8-hotspot`
- [x] JDK 17 for AGP: `D:\Personal\jdk-17.0.15` (**preferred `JAVA_HOME`**)
- [x] Android SDK: platforms 35+36, build-tools, emulator, NDK 27.1, system-image 35 google_apis x86_64
- [x] AVD `Metronoma_API35` @ `D:\Personal\AndroidAVD`
- [x] User env + PATH via `D:\Personal\set-android-env.ps1`
- [x] Expo SDK 57 scaffold in `mobile/`
- [x] Emulator boot: `emulator-5554`, Android 15, 1080×2400

### Phase 1 — Scaffold & shell UI

- [x] `create-expo-app` → repo root (`App.tsx` + `src/`)
- [x] Custom Metronoma icons/splash via `npm run generate:icons` + `expo-splash-screen`
- [x] `app.json` — package `com.metronoma.app`, dark splash `#080605`, adaptive icons
- [x] Main layout: SafeArea, housing, BPM, controls, play
- [x] Theme tokens for all 15 themes + Random
- [x] Typecheck clean; Metro + native run verified on emulator

### Phase 2 — Engine + audio (critical path)

- [x] Port `types.ts`, `tempo.ts`, defaults, signatures
- [x] `MetronomeEngine` without DOM; `subscribe` + `subscribeVisual`
- [x] `AudioEngine` via **`expo-audio`** + generated WAVs (`mobile/scripts/generate-clicks.mjs`)
- [x] Voice via `expo-speech`; accent/regular volumes
- [ ] Formal BPM timing audit at 40 / 120 / 240
- [x] **Resolved:** `expo-av` crashes New Arch (`UnsatisfiedLinkError` / JSI) — removed; use `expo-audio` only

### Phase 3 — Controls & settings

- [x] Tempo slider, tap tempo, signatures + More
- [x] Settings panel (visualizers, styles, canvas, themes, ambient, toggles, sliders, reset)
- [x] AsyncStorage `precisionMetronome`
- [x] Reset via `Alert.alert`

### Phase 4 — Mechanical visualizers

- [x] Pendulum (5 styles) — **1:1 rewrite** vs `public/reference.html` (see §15)
- [x] Chronograph (3) + LED (2) components
- [x] Beat flash on BPM via visual subscription
- [ ] Side-by-side visual QA vs web for every style

### Phase 5 — Skia canvas effects

- [x] Skia host + theme colors
- [x] All 19 `CANVAS_STYLES` have dedicated Skia cases (`src/engine/canvas/*` + `CanvasVisualizer`)
- [x] Math: Sine, Pulse, Equalizer, Cardio, Waves, March, Cymatics, Bounce
- [x] Particles (deterministic beat-clock approx): Rain, Candle, Bubbles, Warp, Orbit, Burst, Spiral, Hearts, Stars, Dust, Ripple
- [x] Visualizer switcher in settings (screenshot confirmed)
- [ ] Side-by-side visual QA vs web for every canvas style

### Phase 6 — Polish & ambient

- [x] Theme swatches + ambient modes in settings UI (screenshot confirmed)
- [x] Haptics via `expo-haptics`
- [ ] Per-theme Google fonts (`expo-font`)
- [ ] SyncDebug overlay

### Phase 7 — Test, audit, store assets

- [x] Jest unit tests **4/4 pass** (`tempo` + `types`)
- [x] Manual adb UI validation: launch, BPM change, open Configuration, themes
- [ ] Maestro E2E automation
- [ ] Formal A/V sync checklist on headphones
- [x] Store screenshots: `mobile/store/screenshots/play_store_*.png` (1080×2400)
- [x] `npx expo run:android` **BUILD SUCCESSFUL**; debug APK installed & running
- [x] Audit evidence updated

---

## 8. Recommended native dependencies

| Package | Role |
|---------|------|
| `expo` (root App.tsx; no Router required) | App framework |
| `expo-audio` (**required**; do not use `expo-av` on New Arch) | Playback / scheduling support |
| `expo-splash-screen` | Branded splash hide after first layout |
| `expo-linear-gradient` | Pendulum metal / pivot gradients |
| `expo-speech` | Voice count preset |
| `expo-haptics` | Beat / UI vibration |
| `@shopify/react-native-skia` | Canvas effects |
| `react-native-reanimated` | Mechanical motion |
| `react-native-gesture-handler` | Gestures / sheets |
| `@react-native-async-storage/async-storage` | Settings |
| `@react-native-community/slider` | Tempo / volume / angle |
| `lucide-react-native` | Icons |
| `expo-font` + Google font packages | Typography |
| `expo-linear-gradient` | Ambient / housing |
| `react-native-safe-area-context` | Insets |
| Jest + Maestro (or Detox) | Automated tests |

---

## 9. Audio strategy (decision)

**Chosen approach (initial):**

1. Keep the **lookahead scheduler** logic from `MetronomeEngine` (JS timer + schedule-ahead).
2. Replace oscillator synthesis with **pre-rendered PCM/WAV samples** per preset × (accent|regular) where synthesis is simple; keep short procedural generation offline (Node script) into `mobile/assets/sounds/`.
3. Use **`expo-audio`** for low-latency one-shots; for voice use **`expo-speech`**.
4. Drive visuals from a **shared beat phase** (`audibleTime` equivalent) updated each frame — calibrate with measured output latency on Android.
5. If latency is unacceptable after validation, escalate to a native WebAudio-compatible module (`react-native-audio-api` or similar) without changing UI contracts.

**Acceptance:** ±10 ms perceived click vs visual center at 120 BPM on Pixel-class emulator; no drift over 2 minutes.

---

## 10. Testing plan

### 10.1 Automated

| Suite | Coverage |
|-------|----------|
| Unit | `getTempoMarking`, tap-tempo math, theme resolve, persistence serialize |
| Component | Play toggles `isPlaying`; slider clamps 40–240; More signatures set state |
| E2E (Maestro) | Launch → Play → change BPM → open settings → pick theme → pick canvas → back |
| Build | `npx tsc --noEmit`, `expo run:android` |

### 10.2 Manual / audit

- [ ] All 8 sounds audible, accent louder when enabled  
- [ ] All visualizer types + styles render  
- [ ] All 19 canvas effects run without crash  
- [ ] All 15 themes apply tokens  
- [ ] Ambient modes  
- [ ] Haptics on physical device  
- [ ] Settings survive app kill/relaunch  
- [ ] Landscape / safe area no overflow  

### 10.3 Store screenshots (targets)

Capture at Play-friendly phone resolution (e.g. 1080×1920 or device default), store under `mobile/store/screenshots/`:

1. Main — pendulum classic, playing  
2. Chronograph radar  
3. LED matrix  
4. Canvas effect (Sine or Burst)  
5. Settings — themes swatches  
6. Settings — sound / ambient  

---

## 11. Environment reference (Windows)

```text
JAVA_HOME=D:\Personal\jdk-17.0.15
ANDROID_HOME=D:\Personal\AndroidSDK
ANDROID_SDK_ROOT=D:\Personal\AndroidSDK
ANDROID_AVD_HOME=D:\Personal\AndroidAVD
PATH += %JAVA_HOME%\bin
PATH += %ANDROID_HOME%\platform-tools
PATH += %ANDROID_HOME%\emulator
PATH += %ANDROID_HOME%\cmdline-tools\latest\bin
```

AVD: `Metronoma_API35` (Pixel 7, API 35 google_apis x86_64).  
Helper: `D:\Personal\set-android-env.ps1`.  
Dev: `cd mobile && npx expo start` then keep Metro alive; `adb reverse tcp:8081 tcp:8081`.

---

## 12. Progress log

| Date | Update |
|------|--------|
| 2026-08-13 | `AGENTS.md` rewritten for Expo conversion mission |
| 2026-08-13 | Codebase analysis; `AUDIT_CONVERSION.md` created |
| 2026-08-13 | Installed SDK packages, NDK, JDK 17, AVD under `D:\Personal` |
| 2026-08-13 | Scaffolded Expo 57 under `mobile/`; ported engine/UI/settings/Skia |
| 2026-08-13 | Generated click WAVs; first Android native debug build |
| 2026-08-13 | Fixed crash: replaced `expo-av` → `expo-audio` (New Arch JSI) |
| 2026-08-13 | App running on emulator; Jest 4/4; store screenshots captured |
| 2026-08-13 | **Restructured: Expo promoted to repo root; Next.js archived to `_reference/web/`** |
| 2026-08-13 | Icons from `public/icons/` wired into `assets/` |
| 2026-08-13 | All 19 canvas styles have dedicated Skia renderers; pendulum BPM weight parity |
| 2026-08-13 | Ambient pulse overlay + housing beat flash; AVD tuned (host GPU, 3GB RAM) |
| 2026-08-13 | Dev policy: Metro/`expo start` only — no production builds unless asked |
| 2026-08-13 | Pendulum 1:1: classic rivet dot, metal gradients, gear spin, baton SVG taper, fork tines |
| 2026-08-13 | Regenerated Expo icons/splash/adaptive via `generate-icons.mjs`; wired `expo-splash-screen` |
| 2026-08-13 | Emulator QA: classic weight **rivet dot** visible; gear ring + brass pivot present |
| 2026-08-13 | `expo prebuild` refreshed Android splash `#080605` + brand logos; debug rebuild in progress |
| 2026-08-13 | **Layout fix:** pendulum/chrono/LED use measured-pixel centering + FILL helper (no `...StyleSheet.absoluteFill` / `left:50%`); rod bottom-origin via translate+rotate |
| 2026-08-13 | Settings dial icons (vis + 19 canvas); Play/Pause lucide; housing beat-border pulse overlay; `scripts/tune-emulator.ps1` (720×1280) |
| 2026-08-13 | AVD fixed: Pixel **4** (no punch-hole), 1080×1920@320, audio on, cutout insets=0; status bar solid `#080605` |
| 2026-08-13 | Audit moved to `docs/AUDIT_CONVERSION.md`; root `README.md` product overview; release APK → `store/metronoma-1.0.0.apk` |
| 2026-08-13 | **Immersive default:** status/nav hidden; `MainActivity` edge-to-edge; `expo-navigation-bar`; migrate `metronomaImmersiveV2`; APK `store/metronoma-1.0.1.apk` |
| 2026-08-13 | Full-viewport beat flash; no bottom footer gap (inset inside controls); chronograph Skia rewrite; APK `store/metronoma-1.0.2.apk` |
| 2026-08-13 | Chronograph View-parity rewrite (classic/minimal/radar); curved-screen pulse radius heuristic; APK `store/metronoma-1.0.3.apk` |
| 2026-08-13 | LED matrix: true 4×4 grid (80px / gap 6), accent cells `i < barsPerBeat`, orb clamp size |
| 2026-08-15 | **Keep-awake while playing:** `expo-keep-awake` FLAG_KEEP_SCREEN_ON only during playback; APK `store/metronoma-1.0.5.apk` |

---

## 13. Open questions / risks

1. **JDK** — Prefer **17** (`D:\Personal\jdk-17.0.15`); JDK 25 kept but not for AGP.  
2. **Haptics** — Web ms patterns vs Expo impact styles — approximate.  
3. **Voice timing** — TTS may lag clicks.  
4. **iOS** — not on this Windows host.  
5. **Canvas parity** — all 19 styles implemented in Skia; visual QA vs web still pending.  
6. **Metro lifecycle** — keep `expo start` running; cold bundle can take 1–5+ minutes.  
7. **Dev warning toast** — “Open debugger to view warnings” visible in debug builds (hide for store).  
8. **Native splash** — after asset/`app.json` changes, debug rebuild (`npx expo run:android`) required once so Android picks up new splash resources.

---

## 14. Definition of done

- [x] Expo app at **repo root** builds and runs on Android emulator from `D:\Personal` tooling  
- [ ] Feature checklist (Section 7 Phases 2–6) fully complete (canvas fonts/sync remain)  
- [x] Unit tests green; partial manual UI audit done  
- [x] Store screenshots captured (main + settings + themes)  
- [x] Brand icons/splash generated (not Expo defaults)  
- [x] Pendulum details match reference (rivet, pivot, gear, styles)  
- [x] This audit’s checkboxes reflect reality (updated 2026-08-13)

---

## 15. Pendulum parity audit (reference.html ↔ RN)

Source CSS: `public/reference.html` ≈ L291–313; web component: `_reference/web/components/stage/PendulumVisualizer.tsx`  
RN: `src/components/stage/PendulumVisualizer.tsx`

| Detail | Reference | Native | Status |
|--------|-----------|--------|--------|
| Gear ring 120×120, bottom 8%, opacity 0.5 | dotted border | SVG dashed circle | OK |
| Gear spins 8s linear while playing | `animation-play-state` | Reanimated `withRepeat` | OK |
| Pivot 24×24, bottom 12%, radial brass | CSS radial | LinearGradient 30%→100% | OK |
| Rod bottom 14%, height 70%, origin bottom | CSS | Reanimated + `transformOrigin` | OK |
| Classic rod 4px metal L→R gradient | CSS | LinearGradient | OK |
| Classic weight 60×24, metal top→bottom | CSS | LinearGradient | OK |
| **Weight center rivet 8×8** | `::after` housing-shadow | `weightDot` View | OK (was missing) |
| Inset top highlight | `inset 0 1px 0 rgba(255…)` | 1px highlight View | OK |
| Weight bottom% vs BPM | `20+((bpm-40)/200)*50` | same | OK |
| Swing `cos(beat·π)·swingAngle` | JS scheduler | `subscribeVisual` | OK |
| Neon glow rod/weight | box-shadow | RN shadow/elevation | Approx |
| Baton taper polygon | `clip-path` | SVG Polygon | OK |
| Fork dual rails | border-left/right | two 4px tines | OK |
| Bell capsule radius | complex border-radius | approx TL/TR 15, BL/BR 3 | Approx |

**Emulator check:** classic style must show dark rivet on weight; play → gear rotates + rod swings with clicks.

### Layout / positioning (2026-08-13 follow-up)

| Issue | Cause | Fix |
|-------|-------|-----|
| Weight jammed to screen edge | `left:50%` + weak stage fill; Reanimated ignored `transformOrigin` | Measure stage; pixel-center gear/rod/pivot; bottom-origin via `translateY ± h/2` + rotate |
| Stage not full width | Spreading registered `StyleSheet.absoluteFill` / missing `width:'100%'` | Explicit absolute insets + `VisualizerStage` `width:'100%'` |
| Chrono size fixed 200 | Missed `min(50dvh,70vw,200)` | `onLayout` face size |
| FILL runtime error | Hermes choked on exported `FILL` const | Removed `fill.ts`; local `ABSOLUTE_FILL` objects only |

### Edge-to-edge + visual parity (2026-08-13)

| Item | Change |
|------|--------|
| System bars | Transparent status/nav; housing draws edge-to-edge; `useSafeAreaInsets` pads camera + gesture |
| Status Bar toggle | Settings → Mechanics; default **on**; persists in `precisionMetronome` |
| Ambient color | Real swatch picker (HSV + presets) replacing hex-only `TextInput` |
| LED orb | Idle metal-dark→housing-shadow gradient; tick metal-light→metal-base + glow |
| Chrono radar | Skia `SweepGradient` (web conic); classic hand glow |
| Canvas idle | Visual rAF always-on with ½-speed idle clock (Orbit etc. animate when stopped) |

