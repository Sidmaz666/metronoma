# Metronoma — Precision Metronome

![Metronoma preview](/public/preview.png)

A browser-based precision metronome built for musicians. Everything you need to keep time: accurate lookahead audio, tap tempo, flexible time signatures, and a wide range of visual feedback — from classic mechanical metronome displays to colorful canvas rhythm effects.

Runs entirely in the browser, installable as a PWA, and ready for offline practice.

## Commands

```bash
npm run dev            # start the dev server (app at /)
npm run lint           # ESLint over the whole repo
npm run build          # production build + TypeScript check
npm run start          # serve the production build
npm run generate:icons # regenerate PWA/app icons
```

## Features

- **Accurate timing** — lookahead Web Audio scheduler for reliable, latency-free beats.
- **8 sound presets** — analog, digital, wood, clave, drum, bell, tabla, and voice, each with independent accent and regular volumes.
- **Haptic feedback** — vibrates in sync with the beat on supported devices.
- **3 mechanical visualizers** — pendulum (5 styles), chronograph, and LED.
- **19 canvas effects** — sine, pulse, equalizer, cardio, waves, march, cymatics, bounce, rain, candle, bubbles, warp, orbit, burst, spiral, hearts, stars, dust, and ripple.
- **Tap tempo** — tap to find the beat, or use the 40–240 BPM slider.
- **Tempo markings** — Largo through Prestissimo.
- **Time signatures** — 2/4, 3/4, 4/4, 6/8, plus a "More" popover with 1/4, 2/2, 3/8, 5/4, 5/8, 7/4, 7/8, 9/8, 11/8, and 12/8.
- **Settings panel** — pick visualizer and effect styles, 15 themes, ambient light modes with custom color picker, accent downbeat, pendulum motion, haptics toggles, and swing-angle control.
- **Keyboard shortcuts** — Space toggles play/pause, Esc closes the settings or popover.
- **Installable PWA** — full app icons, manifest, and offline-ready static build.

## Project Structure

```
app/                   Next.js App Router routes, metadata, and generated icons
components/            MetronomeApp root, engine modules, and all UI views
  metronome/
    engine/            framework-agnostic engine: audio, tempo, haptics, canvas effects
    view/              main view (housing + stage + controls), settings view
    bpm/               tempo display and time-signature label
    controls/          play button, tempo slider, time-signature picker
    stage/             pendulum, chronograph, and LED visualizers
    settings/          settings panel UI
scripts/
  generate-icons.mjs   procedural SVG/PNG/ICO icon generator (zero image dependencies)
public/                static assets, PWA icons, reference implementation served at /reference.html
```