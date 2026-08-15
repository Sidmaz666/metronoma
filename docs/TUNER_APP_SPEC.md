# Tunoma — Guitar Tuner App Specification

**Working title:** Tunoma (same naming family as Metronoma; final brand TBD)  
**Purpose of this file:** product, UX, and engineering spec for a **separate copy** of the Metronoma Expo codebase, transformed into a tuner. Do **not** turn the current metronome runtime into a tuner. Clone the repo (or copy the tree), then implement against this document.  
**Date:** 2026-08-14  
**Product model:** **identical to Metronoma.** One simple app. Open it, use every feature, persist settings. **No ads, no account, no subscription, no IAP, no “Pro,” no feature gates.** Alternate tunings, chromatic, custom A4, strobe, themes — all included, same as Metronoma includes every visualizer and theme.  
**Goal:** a tuner that is **better than GuitarTuna** on **function and UI/UX**, while staying as simple and complete as Metronoma — not a learning platform, not a store.

This spec is the source of truth for that clone. Metronoma remains the visual/interaction DNA. Well-known tuner apps (GuitarTuna, Fender Tune, BOSS, Peterson, Cleartune, gStrings, Pano Tuner, n-Track, TonalEnergy, Airyware, ChromTuner, Pitched!, Simply Tune, Tunable) are **category conventions** to learn from. Their paywalls are noted only as research; **this app never copies that model.**

---

## 0. How to use this document

1. Copy `metronoma-app` to a new repo / folder (e.g. `tunoma-app`).
2. Keep Expo root layout, theme tokens, housing shell, settings primitives, Skia/Reanimated, haptics, AsyncStorage patterns.
3. Replace the metronome engine with a pitch engine; remap visualizers from **beat phase** → **pitch frame**.
4. Treat every **MUST** below as non-negotiable for v1. **SHOULD** is v1 if time allows, else v1.1. **COULD** is v2.
5. Update the clone’s `AGENTS.md`, `README.md`, package name, and persistence key. Do not edit Metronoma’s runtime to “also be a tuner.”

**Product model (same as Metronoma — non-negotiable):** this is not a freemium tuner. There is no Tuna Pass, no Tools/Play/Unlimited, no Fender “Pro Tuner” SKU. Ship one APK/app, every control in Settings works, every tuning in the catalog is selectable. If a feature is in this spec, it is in the app — not behind a lock icon.

Stay simple: housing, stage, controls, Configuration panel. No songs, tabs, lessons, games, or accounts. Open → listen → tune → done.

---

## 1. Product vision

### 1.1 One-sentence pitch

The same kind of app as Metronoma: a single, complete instrument — here a tuner instead of a metronome. Same housing, themes, settings, and “everything included” model. Chromatic and string-guided tuning, any A4 you want, visualizers that make pitch as expressive as Metronoma makes time.

### 1.2 Who it is for

| Persona | What they need | How we win |
|---------|----------------|------------|
| Beginner | Auto string detect, huge note, green = good, reference tone | Same one-screen simplicity as Metronoma |
| Intermediate | Drop / open / DADGAD, capo, left-handed, 7/12-string | All presets in the picker, like time signatures |
| Gigging / studio | Cents + Hz, strobe, A4 435/442/432, noise gate, haptics | Always on screen / in Configuration — nothing extra to buy |
| Orchestral / HIP / 432 crowd | A4 300–600 Hz at 0.1 Hz, live calibrate, historical presets | Concert pitch is a normal settings group, like BPM is for Metronoma |
| Multi-instrument | Guitar, bass, uke, bowed strings, mandolin, banjo… | Instrument list in the app, same as visualizer list |
| Metronoma user | Same housing, themes, ambient glow, settings grammar | Instant familiarity |

### 1.3 Same as Metronoma — what this app is not

Metronoma is a metronome: no store, no login, no locked themes. The tuner clone is the same shape.

**Never add**

- Ads, subscriptions, in-app purchases, “unlock,” “Pro,” “Pass,” or greyed-out tunings.
- Accounts, cloud sync, social, or a song/tab/lesson catalog.
- A second SKU for cents, Hz, chromatic, custom A4, or extra instruments.

**Also out of scope (keeps it simple)**

- Song tabs, Smart Scroll, Yousician-style lessons, chord games, jam-track marketplace.
- Claiming Peterson “Sweetener™” brand names or copying proprietary offset tables. Implement **original** stretch / just / per-string offset presets and a user editor (see §8).

A compact **pitch pipe / drone** is part of the tuner (like Metronoma’s click sounds). An optional tiny metronome later is fine; it is not a second product and is not paid.

### 1.4 Success bar vs GuitarTuna

| Dimension | GuitarTuna (typical) | Tunoma (same model as Metronoma) |
|-----------|----------------------|----------------------------------|
| App shape | Tuner + songs + ads + plans | **One tool**, like Metronoma |
| Time-to-tune | Fast auto, cartoon needle | Equal speed + lock + haptic |
| Alternate tunings | Many locked | Full catalog in the picker, always |
| Chromatic | Often locked | A mode chip, always |
| Custom tunings | Often locked | Unlimited on device, always |
| A4 / concert pitch | Weak / buried | Settings group + main-screen chip: 300.0–600.0 Hz, 0.1 Hz, named presets, live calibrate |
| Strobe / 0.1¢ | No | Yes, as a visualizer |
| Temperaments / stretch | No | Yes, in Configuration |
| UI | Playful, ad-heavy | Metronoma housing, 15 themes, ambient |
| Offline | Tuner yes; extras no | Whole app offline |
| Monetization | Freemium | **None** — same as Metronoma |

---

## 2. Competitive research

Researched 2026-08-14 from vendor pages, store listings, support docs, and reviews. Use this as the **feature and UX convention** map — not as a business model to copy. Competitors often lock tunings or A4; **Tunoma does not.**

### 2.1 GuitarTuna (Yousician) — category leader to beat

**Positioning:** 100M+ downloads, 4.8★. Strong auto tuner, then a Yousician funnel (songs, ads, paid plans). We take the **tuner UX conventions**, not the store.

**What they do well**

- Opens on the tuner. Auto mode: pluck → they guess the string → needle + checkmark.
- Manual mode: tap a string, hear the target, lock that string (critical for new strings / very flat instruments).
- Acoustic vs electric headstock graphic; left-hand flip.
- Instruments: 6/7/12-string guitar, bass 4/5, ukulele, violin, viola, cello, fiddle, mandolin, banjo 4/5, balalaika, cavaquinho (~15).
- ~111 tunings advertised; ~27 for 6-string guitar (Standard, Drop D/C/A, Open G/D, DADGAD, half-step down, chromatic…).
- Beginner copy: sharp = right of center (loosen), flat = left (tighten). Clean pluck, near soundhole.
- Extras (not our fight): chords, tabs, metronome, ear trainer, games.

**What they do poorly (do not copy the model)**

- **Locked tunings / chromatic / extras.** We ship the full catalog in the app, the way Metronoma ships every time signature.
- **Ads and upsells** during a 20-second tune. We never show them.
- **Bloat** (songs, games, lessons). We stay a tuner, the way Metronoma stays a metronome.
- **Weak concert-pitch UI.** 432 / 435 / 442 / 415 belong in Configuration, always — not a paid add-on (Fender’s Pro Tuner is 420–460 Hz and gated; we still don’t gate, and we go wider).
- **No strobe, no temperament, no Hz-as-hero, no sweetened/stretch, no 0.1¢.**
- Cartoon needle vs a crafted instrument object. Fine for kids; not Metronoma.

**Conventions to keep (industry UX, not GuitarTuna IP)**

- Auto + Manual + Chromatic.
- String rail / headstock with target note letters.
- In-tune checkmarks per string; “all green” completion.
- Reference tone on string tap.
- Left-handed mirror.
- Acoustic / electric visual (optional skin), not a detection requirement.

### 2.2 Fender Tune

**Strengths:** Clean amp-brand UI; Auto / Manual (interactive headstock + pitch pipe) / Chromatic; 26+ presets (Standard, Drop D/C, Open G/D/E, DADGAD, uke GCEA, bass EADG / BEADG); custom tunings saved to account; offline tuner; Tune Plus chords/scales/drums.

**Gaps:** cents, Hz, and A4 420–460 live in a separate “Pro Tuner” upsell there. No temperaments. A4 range too narrow (misses 415, 432, 435, 466). Brand-locked headstock.

**Take:** same three modes and preset breadth; cents, Hz, and A4 are normal UI (like BPM on Metronoma). A4 range wider than 420–460.

### 2.3 BOSS Tuner (Roland)

**Strengths:** Looks like a TU-3 / Waza; players already know the needle + streamers; reference pitch + sensitivity; “I already know how to tune.”

**Gaps:** Little instrument guidance; almost no Metronoma-grade beauty or alternate-tuning library.

**Take:** Offer a **pedal / needle** visualizer that feels like a TU-3 **without copying Roland trademarks**. Sensitivity + A4 as hardware-like controls.

### 2.4 Peterson (StroboClip, iStroboSoft, StroboStomp)

**Strengths:** Gold standard. True / virtual strobe, **0.1 cent**, Sweetener presets (EQU, GTR, ACU, BAS, 12S/12U, DAD, BFE/BFA…), A4 often 400–490 Hz (hardware) or wider. Stretch / inharmonicity awareness on high-end units.

**Gaps:** Expensive, specialist UI, not beginner-guided.

**Take:** Strobe visualizer + 0.1¢ display + **our own** offset presets + user offsets. Never use the names Sweetener™ / GTR / ACU as product terms.

### 2.5 Cleartune, insTuner, Pano Tuner, gStrings, Pitched!

**Shared conventions of “serious chromatic” apps**

- Giant note name + octave (A4, E2).
- Analog needle / note wheel.
- Cents and often Hz.
- A4 calibration (gStrings: orchestra shift; Pitched!: vary from 440; ChromTuner Pro: 349–500 Hz + auto-detect).
- Temperaments (gStrings: just, Pythagorean, meantone, custom).
- Pitch pipe / tone generator.
- Sensitivity / input gate.
- Transpose for Bb instruments (Pitched!).
- Hands-free chromatic (no tap between strings).

**gStrings** is the Android power-user classic: custom tunings + custom temperaments. **Pano Tuner** is speed + cents. **Cleartune** is the iOS needle+wheel icon.

**Take:** All of the above are **MUST** for a “better than GuitarTuna” tuner aimed at people who outgrow cartoons.

### 2.6 n-Track Tuner

Spectrum analyzer, sonogram, 3D spectrum, needle, pitch pipe, 0.1¢, Latin/English note names, **calibrate from a live note**, alternate temperaments.

**Take:** Spectrum / waveform as optional visualizers (maps cleanly onto Metronoma canvas). Live “this piano is 442.3 Hz” calibration is a MUST.

### 2.7 TonalEnergy

Ensemble/education app: C0–C8, skill-level forgiveness, just vs equal, transposition, notation systems (English, solfège, Northern European, Carnatic/Hindustani), tone generator with chords.

**Take:** Forgiveness levels, notation options, wide pitch range. Skip the full band-rehearsal suite for v1.

### 2.8 Airyware, ChromTuner, Lumituner, Calcophony

Pro / strobe web+app: A4 300–600 Hz (Airyware), 349–500 (ChromTuner), 392–494 (Calcophony). Historical temperaments. Capo 0–11, transpose ±11. Denoise. Waveform. Custom Railsback / stretch. Inharmonicity.

**Take:** This is the ceiling for **functions**. We steal the **capability list**, wrap it in Metronoma UX.

### 2.9 Simply Tune, Chordify, Positive Grid

Simply Tune: guided beginner tuner, free-ish, less bloat than GuitarTuna. Chordify: polyphonic / chord interest. Bias FX: tuner inside an amp sim.

**Take:** Keep guided flow. Polyphonic chord detection is **COULD** (hard, often wrong on guitar). Don’t build an amp sim.

### 2.10 Hardware conventions players already know

| Device | Habit to respect |
|--------|------------------|
| Clip-on chromatic (Snark, etc.) | Fast, ±1–3¢, A4 430–450-ish, needle + LEDs |
| BOSS TU-3 | Streamers + needle, mute/bypass mental model, A4, flat/sharp LEDs |
| Peterson strobe | Pattern **stops** when in tune; drift direction = sharp/flat |
| Pitch pipe / tuning fork | Hear A4 or string; ear-tune |

On-screen: **flat left / sharp right** (Western tuner convention). Green center. Optional invert for accessibility.

---

## 3. Category conventions (must feel native)

Anyone who has used a tuner should not need a manual.

1. **Microphone permission** on first listen, with a one-screen explanation (not a crash).
2. **Pluck one string**, let it ring; don’t strum unless a future polyphonic mode is on.
3. **Auto** guesses string from nearest target in the active tuning.
4. **Manual** pins one string so a very flat string isn’t misread as another note.
5. **Chromatic** shows nearest 12-TET (or current temperament) note, any instrument.
6. **Needle / LEDs:** left = flat (tune up), right = sharp (tune down), center = in tune.
7. **Strobe:** drift left/right with error; freeze = in tune (document this in-app once).
8. **In-tune window** default ±5 cents (ear limit ≈ 5¢); pro ±1–2¢; beginner ±10–15¢.
9. **Note spelling:** default sharps (C# not Db) with a flats / mixed mode.
10. **String order:** low → high displayed left-to-right **or** as a headstock (6th string at the nut side). Left-handed mirrors.
11. **Retune pass:** after all strings green, prompt a second pass (neck relief / tension).
12. **Electric:** clean, low volume, no distortion/fx; unplugged still works via mic.
13. **Acoustic:** phone near soundhole / 12th fret, not in a pocket.
14. **Silence gate:** don’t twitch the needle on room noise.
15. **Hold last pitch** briefly so a decaying note doesn’t vanish.

---

## 4. Metronoma DNA (UI/UX to preserve in the clone)

The clone should feel like the same object with a different instrument inside.

### 4.1 Shell

- Full-screen **housing** (`housingBase` / light / dark / shadow).
- Immersive: status bar off by default; **Show Status Bar** toggle; always keep safe-area for cutout / home gesture.
- Top **readout block** (today: BPM). Tuner: giant **note + octave**, cents, Hz, A4 badge.
- Center **stage** (today: pendulum / chrono / LED / canvas). Tuner: needle, strobe, LED, canvas pitch effects.
- Bottom **controls gradient** (`housingDark` → `housingShadow`) into the home indicator. No separate footer strip.

### 4.2 Settings grammar (keep the primitives)

Reuse: `DialGrid`, `OptionList` + check, `SettingsSliderRow`, `Toggle`, `AmbientColorPicker`, theme **swatches**, group titles, **Danger Zone → RESET ALL SETTINGS**, close X.

Suggested settings groups for the tuner (same visual language):

1. Display / visualizer (needle, strobe, LED, canvas + styles)
2. Material & finish (15 themes + Random — **keep all Metronoma themes**)
3. Ambient lighting (pulse / RGB / static / off — driven by **cents / lock**, not beat)
4. Instrument & tuning
5. Concert pitch (A4) — **first-class group, not a buried slider**
6. Temperament & offsets
7. Detection (algorithm, gate, smoothing, in-tune window)
8. Reference tones & haptics
9. Notation, handedness, capo / transpose
10. Mechanics (status bar, hold last note)
11. Danger zone

### 4.3 Motion & light

| Metronoma | Tuner mapping |
|-----------|----------------|
| Pendulum swing | Needle / fork / baton mapped to cents (−50…+50) |
| Chrono / radar | Strobe disc or polar cents |
| LED orb / matrix | Green lock, blue-flat, magenta-sharp (Lumituner-like, original palette via theme `signalColor`) |
| 19 canvas effects | Driven by waveform, cents, confidence, lock pulses |
| Ambient pulse-to-beat | Pulse on **in-tune lock**; RGB shifts with cents; static glow |
| Haptics on beat | Tick when entering in-tune window; optional tick on leaving; intensity slider |
| Housing beat flash | Housing flash on lock |

### 4.4 Type & chrome

- Giant numeric/note (BPM is 56/900 weight) → note name that large.
- Dim metal captions: `BEATS / MIN` → `CENTS` / `HZ` / `A4 = 435.0`.
- Metal dials for instrument / tuning (like time-signature chips).
- Play button → **Listen / Mute listen** (mic on/off). Listening is the default “running” state.

### 4.5 Persistence

Metronoma: AsyncStorage `precisionMetronome`.  
Tuner clone: new key e.g. `precisionTuner` / `tunoma`. Persist everything in §12.

---

## 5. Information architecture

```
App
├── Main housing
│   ├── Readout: note, octave, ±cents, Hz, A4, temperament chip
│   ├── Stage: visualizer (needle | strobe | LED | canvas)
│   └── Controls:
│       ├── Instrument + tuning picker (main chips + More)
│       ├── Mode: Auto | Manual | Chromatic
│       ├── String rail (hidden in chromatic)
│       ├── A4 quick chip (opens concert-pitch sheet)
│       └── Listen toggle
├── Settings (full panel, same as Metronoma Configuration)
└── Optional sheets: custom tuning editor, live calibrate, temperament editor
```

**One-thumb rules**

- Open app → already listening (after permission) → pluck → done.
- Switch Drop D without opening settings (main chips: Standard, Drop D, Eb, Chromatic, More).
- A4 visible on main screen at all times (e.g. `A4 440.0`). Tap to change. Never hide 435 Hz behind Pro.

---

## 6. Feature inventory

### 6.1 Modes — MUST

| Mode | Behavior |
|------|----------|
| **Auto** | Map detected pitch to nearest string in the active tuning (with hysteresis so E2 doesn’t flip to D2 while you’re approaching). Show that string as selected. |
| **Manual** | User selects string; ignore other target notes; still show if they’re in a different octave by mistake. Play reference tone on select. |
| **Chromatic** | Nearest pitch class in current temperament + A4; no string rail required. Full range. |

### 6.2 Readouts — MUST

- Note name + accidental + octave (scientific: E2, A4).
- Cents vs target, signed, **one decimal** (e.g. `−3.2 ¢`).
- Frequency in Hz, **two decimals** (e.g. `329.63 Hz`).
- Target frequency for the selected/auto string.
- Confidence / signal quality (quiet meter or “weak signal”).
- In-tune boolean + per-string lock flags.
- Current A4, temperament, capo, transpose — as compact chips.

### 6.3 Concert pitch (A4) — MUST (hero)

See **§7** (full section). This is a primary differentiator.

### 6.4 Instruments & tunings — MUST

See **§9**. Every listed preset is in the picker (like Metronoma time signatures). Custom tunings unlimited on device.

### 6.5 Visualizers — MUST

See **§10**.

### 6.6 Detection — MUST

See **§11**.

### 6.7 Reference audio — MUST

- Pitch pipe: selected string or any chromatic note, matching A4 + temperament + capo/transpose.
- Waveforms: sine (pure), square-ish “digital,” triangle, plus **guitar-ish plucked** and **wood** (reuse Metronoma sound design taste — analog/digital/wood/bell).
- Volume slider; stop on second tap.
- Optional **drone** (hold A or root) for ear tuning / intonation.
- Do not block the mic tuner while a short reference blip plays; duck or sequence so detection isn’t confused (play tone, then listen, or use a “tone only” lock).

### 6.8 Haptics — MUST

- In-tune enter pulse (configurable).
- Optional metronomic “almost” (off by default — annoying on stage).
- Intensity 0–100%; master toggle (Metronoma pattern).

### 6.9 Capo, transpose, handedness, notation — MUST

- **Capo:** 0–12. Targets shift up by N semitones; UI still shows open-string names **or** sounding pitch (toggle: “Show sounding notes”).
- **Transpose:** ±12 semitones for the whole instrument (baritone guitar, etc.).
- **Left-handed:** mirror string rail / headstock.
- **Notation:** English A–G sharps; English flats; mixed; solfège (Do–Si); optional H for B (Northern European).
- **Enharmonics:** B# / Cb policy consistent with notation mode.

### 6.10 Forgiveness / skill — MUST

Three in-tune windows (TonalEnergy idea, our labels):

| Level | Window | Use |
|-------|--------|-----|
| Easy | ±12 ¢ | Beginners, noisy rooms |
| Standard | ±5 ¢ | Default |
| Precise | ±1 ¢ | Strobe / setup / intonation |

Custom window slider 1–20 ¢ in settings.

### 6.11 Live calibrate — MUST

“This source is my A.” User plays a note (or we detect A), tap **Use as A4**. Sets A4 so that note reads 0¢ as the chosen pitch class. Essential when matching a piano, recording, or another guitar. Confirm with the computed Hz (e.g. 442.18).

### 6.12 Temperaments & offsets — MUST / SHOULD

See **§8**.

### 6.13 12-string courses — MUST

For 12-string presets: tune **octave** and **unison** courses (low E/A/D/G octaves; B/E unisons). Manual mode should offer **course A / course B** or “octave string” vs “main string.” UI copy: tune the octave string slightly with care (beating).

### 6.14 Accessibility — MUST

- Color is not the only in-tune signal (cents number + haptic + checkmark).
- Large tap targets (string buttons ≥ 44 dp).
- Screen reader: “E 2, 8 cents flat, 80 hertz signal.”
- Reduce motion: freeze canvas particles; keep needle.
- High-contrast theme already covered by Cyber / Obsidian / Carbon.

### 6.15 SHOULD (v1 if possible)

- Spectrum analyzer + scrolling pitch history (n-Track / web tuners).
- Per-string user cent offsets (custom sweetener).
- Historical temperament pack (Werckmeister III, Kirnberger III, Vallotti, quarter-comma meantone, Pythagorean, Just major/minor with root).
- Buzz-Feiten-**style** offset pack clearly labeled as “compensated nut style (generic, not licensed).”
- Intonation helper: tune open, then 12th fret (or harmonic); show delta (setup techs).
- Multiple saved **rigs** (“Les Paul Drop C”, “Nylon 435 Hz”).
- Export/import tunings as JSON.

### 6.16 COULD (v2)

- Polyphonic strum → which strings are out (hard; GuitarTuna doesn’t truly nail this).
- Clip-on hardware / USB audio interface input.
- Watch app.
- Railsback / piano stretch curves.
- True inharmonicity model from recorded partials.
- Simple metronome (or deep-link to Metronoma).
- Ear-training mini-game (only if it doesn’t pollute the tuner).

---

## 7. Concert pitch (A4) — deep specification

**This is a normal Metronoma-style setting**, not a premium extra. GuitarTuna barely surfaces it; Fender’s app treats 420–460 Hz as an add-on. We treat A4 like Metronoma treats BPM: always visible, fully adjustable.

### 7.1 Why it matters

A4 is the frequency of A above middle C. All other equal-tempered notes are

```text
f(n) = A4 * 2^((n - 69) / 12)
```

where `n` is MIDI note (A4 = 69). Changing A4 scales **every** target. Drop D at A=435 is not the same as Drop D at A=440.

GuitarTuna barely surfaces this. Some apps sell a narrow A4 range as an extra. Hardware clip-ons often only 430–450. Orchestras, HIP groups, 432 users, and anyone matching a piano need a real control. Put it on the main chip + Configuration, same prominence as BPM on Metronoma.

### 7.2 Range and precision — MUST

| Parameter | Value |
|-----------|--------|
| Range | **300.0 – 600.0 Hz** (covers Airyware / Sonic Research class; includes 415, 432, 435, 466) |
| Step | **0.1 Hz** |
| Default | **440.0** |
| Display | Always `A4 440.0` with one decimal |
| Input | Slider + numeric keypad + presets + live calibrate |

Validate: out-of-range rejected with a toast, not a crash.

### 7.3 Named presets — MUST

Show **name + Hz + one-line context** in a DialGrid / OptionList (Metronoma style). Selecting a preset sets A4; user can still nudge 0.1 Hz.

| Hz | Label | Context |
|----|--------|---------|
| 392.0 | French Baroque (chamber) | Often cited ~A392 |
| 415.0 | Baroque (HIP) | ≈ one equal semitone below 440; modern period-instrument consensus |
| 422.5 | Classical (approx.) | Early Classical / transitional |
| 430.0 | Classical / mid | Common “Classical pitch” ballpark |
| 430.5 | Scientific (C4≈256) | Philosophical / scientific pitch (A4 ≈ 430.54) |
| 432.0 | Verdi / alternative | Popular alternative; ≈ −31.8 ¢ vs 440 |
| **435.0** | **Diapason normal** | **French 1859 / Convention of 1885. User-requested example. Must be a one-tap preset, not “type 435.”** |
| 439.0 | New Philharmonic | Pre-ISO compromise (439 is prime; labs preferred 440) |
| **440.0** | **ISO 16 / concert** | International standard (ISO 16:1975, confirmed) |
| 441.0 | Orchestra +1 | Common bump |
| 442.0 | Europe / many orchestras | ≈ +7.9 ¢ vs 440 |
| 443.0 | High orchestral | DE / some Asia |
| 444.0 | Bright orchestral | Upper common band |
| 452.0 | Old Philharmonic high | 19th c. high pitch (approx.) |
| 466.2 | Chorton (approx.) | ≈ +1 semitone; some German Baroque church pitch |

Also a **Custom** tile that focuses the numeric field.

### 7.4 Quick access — MUST

- Main housing: persistent A4 chip.
- Settings group **Concert Pitch** with slider, presets, live calibrate, and a sentence: “Targets, cents, strobe, and reference tones all follow this A4.”
- Optional “A4 lock” so theme/reset doesn’t wipe a session’s 442.3 (Reset All still clears it, with confirm).

### 7.5 Live calibrate — MUST

Flow:

1. User chooses “Calibrate from sound.”
2. They play a sustained note (ideally A, or we ask “this is which note?”).
3. Detector averages ~0.5–1.0 s of stable pitch (median).
4. Compute A4 such that the named note sits at 0¢.
5. Preview: “Set A4 to 435.2 Hz?” Confirm.

Safety: require confidence above threshold; reject if signal unstable.

### 7.6 Copy (in-app, short)

Do **not** moralize 432 vs 440. State facts: ISO 16 is 440; 435 is historical French standard; 415 is Baroque convention; orchestras often 441–444. Let the user pick.

---

## 8. Temperaments, stretch, and per-string offsets

### 8.1 Equal temperament (default)

12-TET relative to current A4. 100 cents per semitone. This is what GuitarTuna/Fender/BOSS do.

### 8.2 Built-in temperaments — MUST (small set) + SHOULD (historical)

**MUST**

- Equal (12-TET)
- Just major (root selectable) — M3 ≈ −13.7 ¢, P5 ≈ +2.0 ¢ vs 12-TET (standard just offsets)
- Just minor (root selectable)
- Pythagorean

**SHOULD**

- Quarter-comma meantone
- Werckmeister III
- Kirnberger III
- Vallotti / Young
- Custom 12-note offset table (cents per pitch class)

Store offsets as cents vs 12-TET at the same A4. Document the table in code comments with sources (standard music-theory values, not a competitor dump).

### 8.3 Instrument “voicing” offsets — MUST as a user-editable system

Peterson-style **sweeteners** exist because guitars are not pianos: wound vs plain strings, deflection, the G–B major third, capo stretch on acoustics.

**Do not** ship tables branded as Peterson GTR/ACU.

**Do** ship original, documented presets, e.g.:

| Preset | Idea (document in UI) |
|--------|------------------------|
| Equal | No extra offsets |
| Electric voicing | Slight flattening of high E/B to sweeten G–B third and power-chord unisons — **our** values, tuned by ear in QA, listed in cents in the spec appendix after listening tests |
| Acoustic voicing | Gentle stretch (bass flatter, treble slightly sharper) inspired by public stretch-curve *ideas*, not a clone of ACU |
| Bass vs piano | Slight bass flattening so open bass sits with piano stretch |
| 12-string | Separate octave-course vs main-course offsets |
| Custom | Per-string cents −50…+50, 0.1 ¢ |

User must see **each string’s total target**: 12-TET + temperament + voicing + capo.

### 8.4 Intonation helper — SHOULD

Open string vs 12th-fret (or 12th harmonic). Show both cents. Copy: “If open is in and 12th is sharp, saddle should move back” (standard setup advice). This is a tuner-adjacent feature techs actually use; GuitarTuna doesn’t own it.

---

## 9. Instruments and tunings catalog

**Rule:** more complete than GuitarTuna’s advertised guitar set. **Every preset below is in the app** (same as Metronoma’s time signatures). Scientific pitch names; frequencies derived from current A4.

String order in data: **low → high** (index 0 = lowest).

### 9.1 Guitar — 6-string (MUST)

Frequencies below assume A4=440 for documentation; runtime must recompute.

#### Standard family

| ID | Name | Notes (low→high) |
|----|------|------------------|
| `g6_std` | Standard | E2 A2 D3 G3 B3 E4 |
| `g6_eb` | Half-step down (Eb) | Eb2 Ab2 Db3 Gb3 Bb3 Eb4 |
| `g6_d` | Full-step down (D) | D2 G2 C3 F3 A3 D4 |
| `g6_cs` | C# / Db standard | C#2 F#2 B2 E3 G#3 C#4 |
| `g6_c` | C standard | C2 F2 Bb2 Eb3 G3 C4 |
| `g6_b` | B standard | B1 E2 A2 D3 F#3 B3 |
| `g6_f` | Half-step up | F2 Bb2 Eb3 Ab3 C4 F4 |

#### Drop family

| ID | Name | Notes |
|----|------|-------|
| `g6_dropd` | Drop D | D2 A2 D3 G3 B3 E4 |
| `g6_dropcs` | Drop C# | C#2 G#2 C#3 F#3 A#3 D#4 |
| `g6_dropc` | Drop C | C2 G2 C3 F3 A3 D4 |
| `g6_dropb` | Drop B | B1 F#2 B2 E3 G#3 C#4 |
| `g6_dropas` | Drop A# | A#1 F2 A#2 D#3 G3 C4 |
| `g6_dropa` | Drop A | A1 E2 A2 D3 F#3 B3 |
| `g6_ddropd` | Double drop D | D2 A2 D3 G3 B3 D4 |

#### Open major

| ID | Name | Notes |
|----|------|-------|
| `g6_opend` | Open D (Vestapol) | D2 A2 D3 F#3 A3 D4 |
| `g6_opene` | Open E | E2 B2 E3 G#3 B3 E4 |
| `g6_openg` | Open G (Spanish/Chicago) | D2 G2 D3 G3 B3 D4 |
| `g6_opena` | Open A (slide) | E2 A2 E3 A3 C#4 E4 |
| `g6_openc` | Open C | C2 G2 C3 G3 C4 E4 |
| `g6_openf` | Open F | C2 F2 C3 F3 A3 C4 |
| `g6_openb` | Open B | B1 F#2 B2 F#3 B3 D#4 |
| `g6_opencs` | Open C# (Open D −1) | C#2 G#2 C#3 F3 G#3 C#4 |

#### Open minor / cross-note

| ID | Name | Notes |
|----|------|-------|
| `g6_opendm` | Open D minor | D2 A2 D3 F3 A3 D4 |
| `g6_openem` | Open E minor / cross-note E | E2 B2 E3 G3 B3 E4 |
| `g6_opengm` | Open G minor | D2 G2 D3 G3 Bb3 D4 |
| `g6_openam` | Cross-note A | E2 A2 E3 A3 C4 E4 |
| `g6_opencm` | Open C minor | C2 G2 C3 G3 C4 Eb4 |

#### Modal / folk / modern

| ID | Name | Notes |
|----|------|-------|
| `g6_dadgad` | DADGAD | D2 A2 D3 G3 A3 D4 |
| `g6_daddad` | DADDAD | D2 A2 D3 D3 A3 D4 |
| `g6_cgdgad` | CGDGAD | C2 G2 D3 G3 A3 D4 |
| `g6_orkney` | Orkney / Gsus4 | C2 G2 D3 G3 C4 D4 |
| `g6_emodal` | E modal | E2 B2 E3 E3 B3 E4 |
| `g6_facgce` | FACGCE (math rock) | F2 A2 C3 G3 C4 E4 |
| `g6_nst` | New Standard (Fripp) | C2 G2 D3 A3 E4 G4 |
| `g6_all4` | All fourths | E2 A2 D3 G3 C4 F4 |
| `g6_nashville` | Nashville / high-strung | E3 A3 D4 G4 B3 E4 (document gauges; octave on low four) |

#### Extra well-known (SHOULD, still v1 if possible)

Open Page / Rain Song D-G-C-G-C-D; G6 D-G-D-G-B-E; C6 C-A-C-G-C-E; DADGAD −1; Open G with low C; Dobro-style G-B-D-G-B-D (warn: tension).

**Main chips (like Metronoma 2/4 3/4 4/4 6/8):** Standard, Drop D, Eb, DADGAD, Chromatic.  
**More:** the rest + Custom.

### 9.2 Guitar — 7 / 8 / 9-string — MUST

| ID | Name | Notes |
|----|------|-------|
| `g7_std` | 7-string standard | B1 E2 A2 D3 G3 B3 E4 |
| `g7_dropa` | 7-string drop A | A1 E2 A2 D3 G3 B3 E4 |
| `g8_std` | 8-string standard | F#1 B1 E2 A2 D3 G3 B3 E4 |
| `g8_dropE` | 8-string drop E | E1 B1 E2 A2 D3 G3 B3 E4 |
| `g9_std` | 9-string standard | C#1 F#1 B1 E2 A2 D3 G3 B3 E4 |

Plus drop / standard-down variants in More.

### 9.3 Guitar — 12-string — MUST

Standard courses (low→high pairs): E3+E2, A3+A2, D4+D3, G4+G3, B3+B3, E4+E4.  
Also: Eb 12-string, Drop D 12-string. Manual mode: pick course.

### 9.4 Bass — MUST

| ID | Name | Notes |
|----|------|-------|
| `b4_std` | 4-string standard | E1 A1 D2 G2 |
| `b4_dropd` | 4-string drop D | D1 A1 D2 G2 |
| `b4_dropc` | 4-string drop C | C1 G1 C2 F2 |
| `b5_std` | 5-string (low B) | B0 E1 A1 D2 G2 |
| `b5_highc` | 5-string (high C) | E1 A1 D2 G2 C3 |
| `b6_std` | 6-string | B0 E1 A1 D2 G2 C3 |

 complement: BEADGC, drop A 5-string.

### 9.5 Ukulele — MUST

| ID | Name | Notes |
|----|------|-------|
| `uke_reent` | Soprano/concert re-entrant C | G4 C4 E4 A4 |
| `uke_lowg` | Low G | G3 C4 E4 A4 |
| `uke_d` | D tuning | A4 D4 F#4 B4 |
| `uke_bari` | Baritone | D3 G3 B3 E4 |
| `uke_slack` | Slack key (common) | G3 C4 E4 G4 |

### 9.6 Bowed / mandolin family — MUST

| Instrument | Standard |
|------------|----------|
| Violin / fiddle | G3 D4 A4 E5 |
| Viola | C3 G3 D4 A4 |
| Cello | C2 G2 D3 A3 |
| Double bass | E1 A1 D2 G2 (orchestral; note vs bass guitar octave labeling) |
| Mandolin | G3 D4 A4 E5 (courses) |
| Mandola | C3 G3 D4 A4 |

Fiddle extras (SHOULD): GDAD, AEAE, GDGD (sawmill-style).

### 9.7 Banjo & others — MUST / SHOULD

| Instrument | Tuning |
|------------|--------|
| 5-string bluegrass | G4 D3 G3 B3 D4 (high G drone) |
| 5-string double C | G4 C3 G3 C4 D4 |
| 5-string sawmill | G4 D3 G3 C4 D4 |
| 5-string open D | F#4 D3 F#3 A3 D4 |
| Tenor (jazz) | C3 G3 D4 A4 |
| Tenor (Irish) | G2 D3 A3 E4 |
| Plectrum | C3 G3 B3 D4 |
| Cavaquinho | D4 G4 B4 D5 (common; also GDAE variants) |
| Balalaika (prima) | E4 E4 A4 |

### 9.8 Chromatic catch-all — MUST

Instrument `chromatic`: no string rail; range **C0–C8** (TonalEnergy-class). Covers piano, voice, winds, odd instruments.

### 9.9 Custom tunings — MUST

Editor:

- Pick string count 4–9 (12 as 6 courses).
- Each string: note picker + octave stepper + optional extra cents.
- Name, icon, favorite star.
- Duplicate from current preset.
- Delete (not factory IDs).
- Share JSON.

### 9.10 Factory vs user

Factory IDs stable (`g6_std`). Never localize IDs. Display names localizable later.

---

## 10. Visualizers (Metronoma parity, pitch-driven)

Keep the four families so the clone is recognizably Metronoma.

### 10.1 Needle (replaces pendulum)

Styles (keep five, retargeted):

| Style | Look | Mapping |
|-------|------|---------|
| Classic | Analog meter, −50…+50 ¢ | cents |
| Neon | High-contrast needle + ticks | cents |
| Baton | Thin pendulum-like needle | cents |
| Fork | Tuning-fork silhouette leans | cents |
| Bell | Arc meter | cents |

Idle (no signal): needle at 0, dim. Weak signal: damped. In-tune: snap + glow `signalColor`.

### 10.2 Strobe (replaces chrono)

| Style | Look |
|-------|------|
| Classic | Band(s) drift with cents; freeze at 0 |
| Minimal | Single ribbon |
| Radar | Polar strobe (chrono radar DNA) |

Direction: **flat → one way, sharp → the other** (document; match a single convention and never flip). Speed proportional to \|cents\|, with a floor so 1¢ is still visible (strobe’s whole point).

### 10.3 LED

| Style | Look |
|-------|------|
| Orb | Color: blue flat → green in → magenta/red sharp; brightness = confidence |
| Matrix | 12-TET dots or string dots; active string lit; lock = full matrix flash |

### 10.4 Canvas effects

Keep the **19 names** (Sine, Pulse, Equalizer, Cardio, Waves, March, Cymatics, Bounce, Rain, Candle, Bubbles, Warp, Orbit, Burst, Spiral, Hearts, Stars, Dust, Ripple) so the settings grid stays identical.

Drive with a `PitchFrame` instead of `VisualFrame`:

- `cents`, `absCents`, `inTune`, `confidence`, `rms`, `waveform` (downsampled), `spectrum` (optional), `lockPulse`.

Equalizer / Sine / Waves are natural. Hearts/Stars can pulse on lock. Do not leave effects tied to BPM.

### 10.5 Ambient

- **Pulse:** lock pulse (not tempo).
- **RGB:** hue from cents (cool flat / warm sharp) using theme-safe colors.
- **Static / Off:** unchanged.

---

## 11. Pitch engine (engineering)

### 11.1 Hard requirements

- Native mic capture at 44.1 or 48 kHz; low-latency path; **not** a JS-only FFT on the UI thread.
- DSP on a dedicated thread (C++ TurboModule / Expo native module). Metronoma already allows native modules.
- Expo **dev client** (not Expo Go) is acceptable — same as serious tuner apps (e.g. react-native-tuner-engine).
- Android: `RECORD_AUDIO`. iOS later: `NSMicrophoneUsageDescription` (clone may be Android-first like Metronoma).
- Privacy: **no upload of audio.** On-device only. State that in settings.

### 11.2 Algorithm

Default **YIN** (or YIN-FFT) with parabolic interpolation — standard for guitar tuners (ChromTuner, Lumituner, Tuneo writeups).

**SHOULD:** selectable backend for power users (settings DialGrid):

| Algo | Role |
|------|------|
| YIN | Default guitar |
| MPM (McLeod) | Instruments, stable NSDF |
| pYIN / ensemble | Noisy rooms |
| Autocorr / AMDF | Fallback / low CPU |

Cite libraries to evaluate (not mandatory): `react-native-pitchy`, `react-native-tuner-engine`, custom YIN (Tuneo-style adaptive search). Prefer one well-tested core over three half-wired ones.

### 11.3 Pipeline

```text
Mic → HPF (~60–80 Hz, configurable) → window (Hann)
    → pitch detector → Hz
    → MIDI / note vs A4 + temperament + offsets + capo
    → cents
    → median filter (5) + EMA smoothing
    → hysteresis for note/string changes
    → PitchFrame → Reanimated/Skia (same inversion as Metronoma beat clock)
```

### 11.4 Guitar-specific detection issues — MUST handle

| Problem | Mitigation |
|---------|------------|
| Octave errors (detect 2f) | Prefer fundamental; harmonic product / octave penalty; instrument range clamp |
| Low E / bass B | Longer window / lower minHz (bass ~30 Hz); don’t use a voice-oriented 80 Hz min |
| Inharmonicity (stiff strings) | Track fundamental, not a partial; optional stretch presets |
| Noise / talk | RMS gate; “noise floor EMA”; don’t update note if confidence low |
| Decay | Adaptive YIN threshold as note fades (Tuneo); hold last good pitch N ms |
| Distortion / chords | Copy: “use a clean single note”; gate rejects messy spectra |
| Auto string jump | Hysteresis in cents and time; Manual mode escape hatch |

### 11.5 Range

| Context | minHz | maxHz |
|---------|-------|-------|
| Chromatic | ~16 (C0) | ~4186 (C8) |
| 6-string guitar | ~60 | ~400 (with harmonics headroom) |
| 8-string / 5-string bass | ~25 | ~400 |

Clamp by instrument to reduce octave errors; chromatic uses full range.

### 11.6 Accuracy targets

| Metric | Target |
|--------|--------|
| Stable sine at 110–440 Hz | ≤ **0.5 ¢** typical, **0.1 ¢** display resolution |
| Real guitar, quiet room | lock within ~0.3–0.5 s |
| In-tune LED vs cents | consistent with chosen window |
| CPU | 60 fps UI; DSP < 30% of one core on mid devices |

Jest: pure functions for Hz↔note↔cents, A4 scaling, capo, temperament, tuning tables (Metronoma already tests `tempo.ts` this way).

### 11.7 PitchFrame (replace VisualFrame)

```ts
interface PitchFrame {
  frequencyHz: number | null;
  midi: number | null;
  noteName: string;      // "E"
  accidental: "#" | "b" | "";
  octave: number | null;
  cents: number;         // vs target (auto/manual) or vs chromatic nearest
  targetHz: number | null;
  targetNote: string;
  stringIndex: number | null;
  confidence: number;    // 0..1
  rms: number;
  inTune: boolean;
  isListening: boolean;
  lockPulse: boolean;    // rising edge of inTune
}
```

Same rule as Metronoma: **engine pushes frames; views do not own pitch math.**

---

## 12. Data model & persistence

### 12.1 State (sketch)

```ts
interface TunerState {
  isListening: boolean;
  mode: "auto" | "manual" | "chromatic";
  instrumentId: string;
  tuningId: string;
  customTunings: CustomTuning[];
  selectedString: number | null;
  a4Hz: number;                    // 300.0–600.0
  temperamentId: string;
  temperamentRoot: number;         // pitch class 0–11
  voicingId: string;
  stringOffsetsCents: number[];
  capo: number;
  transpose: number;
  showSoundingNotes: boolean;
  leftHanded: boolean;
  notation: "sharps" | "flats" | "mix" | "solfege" | "northernH";
  inTuneCents: number;
  skill: "easy" | "standard" | "precise";
  algorithm: "yin" | "mpm" | "ensemble";
  noiseGate: number;
  smoothing: number;
  holdMs: number;
  visualizer: "needle" | "strobe" | "led" | "canvas";
  needleStyle: "classic" | "neon" | "baton" | "fork" | "bell";
  strobeStyle: "classic" | "minimal" | "radar";
  ledStyle: "orb" | "matrix";
  canvasStyle: string;
  ambientMode: "pulse" | "rgb" | "static" | "off";
  glowOpacity: number;
  ambientColor: string;
  theme: string;
  activeTheme: string;
  haptics: boolean;
  hapticIntensity: number;
  hapticOnLock: boolean;
  referenceSound: "sine" | "digital" | "wood" | "guitar" | "bell";
  referenceVolume: number;
  showStatusBar: boolean;
  favorites: string[];
  activeRigId: string | null;
}
```

Defaults: listening on (after permission), auto, `g6_std`, A4 **440.0**, equal temperament, standard ±5¢, needle classic, same theme defaults as Metronoma (`random` / walnut), haptics on.

### 12.2 Storage

- Single JSON blob, versioned (`schemaVersion: 1`).
- Migrate on read.
- Reset All restores defaults (confirm modal).

---

## 13. Main-screen control mapping (Metronoma → tuner)

| Metronoma control | Tuner control |
|-------------------|---------------|
| BPM display | Note + octave (same type size) |
| BEATS / MIN | CENTS (big signed number) or dual line CENTS / HZ |
| Italian marking | Tuning name (`STANDARD` / `DROP D`) |
| Time signature chip | Mode chip Auto / Manual / Chromatic |
| Tempo slider | Fine cents isn’t a slider — use **A4 slider** here **or** string-select rail. Prefer **string rail** + keep A4 as chip. Do not leave a dead slider. |
| Time signature picker | Instrument / tuning picker (main + More popover) |
| Play / Stop | Listen / Pause listen |
| Settings gear | Settings (unchanged placement) |

**String rail:** six (or N) metal chips with note letters; selected = `metalBase` fill; locked = check. Tap = Manual + that string + optional reference blip.

**More tunings popover:** same pattern as More time signatures.

---

## 14. Settings panel map (clone)

Keep title **Configuration**.

1. **Display** — Needle / Strobe / LED dials; style subgrids; Canvas & Pitch Effects (19).
2. **Material & Finish** — 15 + Random swatches.
3. **Ambient Lighting** — pulse/RGB/static/off, color, glow.
4. **Instrument** — family list (Guitar 6/7/8/12, Bass, Uke, …) then tunings.
5. **Concert Pitch** — presets, 300–600 slider, numeric, live calibrate. Helper text for 435 vs 440 vs 442 vs 415 vs 432.
6. **Temperament & Voicing** — equal/just/…; voicing presets; custom offsets.
7. **Detection** — algorithm, noise gate, smoothing, hold, in-tune window, skill.
8. **Reference & Haptics** — tone timbre, volume, haptic toggles/strength.
9. **Notation & Play** — left-handed, capo, transpose, sounding notes, accidentals.
10. **Mechanics** — status bar; reduce motion.
11. **Danger Zone** — reset.

---

## 15. UX microcopy & beginner guidance

Short, factual, Metronoma-calm (not GuitarTuna-playful mascot voice).

- First run: “Allow microphone. Pluck one string near the phone. Green center means in tune.”
- Flat: “Tune up (tighten).” Sharp: “Tune down (loosen).”
- Jumping reading: “Play a single clean note. Pause effects. Move closer.”
- New strings: “Use Manual and pick each string. They may be far below pitch.”
- After 6 greens: “Play each string once more — necks shift as tension equalizes.”
- Electric: “Clean tone, low volume, or unplugged.”
- 12-string: “Tune each course. Octaves will beat slightly until close.”

No shame copy about 432 Hz.

---

## 16. Clone transformation plan (code)

Work in the **copy**, not in Metronoma.

### 16.1 Keep

- Expo app root, `app.json` (new `slug`, `package` e.g. `com.tunoma.app`), themes, SystemChrome, settings UI primitives, Skia canvas infrastructure, haptics helper, generate:icons pipeline (new mark).
- File budget: **every file under 1000 lines.**

### 16.2 Replace

| Metronoma | Tuner |
|-----------|--------|
| `src/engine/MetronomeEngine.ts` | `TunerEngine.ts` |
| `audio.ts` click scheduler | mic + reference oscillator / samples |
| `tempo.ts` | `pitchMath.ts` (A4, cents, MIDI, capo) |
| `types.ts` metronome | instruments, tunings, PitchFrame |
| Lookahead click loop | audio capture + DSP callback |
| `BpmDisplay` | `PitchDisplay` |
| Tempo slider | String rail / A4 chip row |
| Time signature picker | Tuning picker |
| PlayButton | ListenButton |
| Pendulum | Needle |
| Chrono | Strobe |
| VisualFrame consumers | PitchFrame consumers |

### 16.3 Permissions & native

- `app.json` Android `RECORD_AUDIO`.
- Foreground: keep screen awake while listening (`expo-keep-awake`).
- Pause listening on background (battery + privacy); resume on foreground if user left it on.

### 16.4 Tests — MUST

- `pitchMath`: A4=440 E4=329.6276…; A4=435 scales correctly; 100¢ = 1 semitone; capo +1.
- Tuning tables: unique IDs; string counts; notes in range.
- Hysteresis: doesn’t flip string every frame.
- Schema migration.

### 16.5 Validation (same bar as Metronoma audit)

- `npm run typecheck`, `npm test`.
- Emulator/device: quiet room + real guitar if possible; document screenshots in the **clone’s** store folder.
- Compare A4=435 vs 440 on the same E string (target Hz must move).
- Compare Auto vs Manual on a very flat string.
- Theme + visualizer matrix smoke test (walnut needle, cyber strobe, etc.).

---

## 17. QA — better tuner, same kind of app as Metronoma

A reviewer should be able to tick:

1. **Same product model as Metronoma:** no ads, no account, no IAP, no lock icons on tunings or A4.
2. **A4 435.0** is a named preset; slider can do 435.7; live calibrate works.
3. Chromatic, Auto, Manual all on the main screen.
4. Cents to 0.1 and Hz to 0.01 always visible (like BPM on Metronoma).
5. Strobe actually freezes at unison, not a fake spinner.
6. Left-handed, capo, 7-string, 12-string, bass 5, uke low G, violin — all in the picker.
7. Custom tuning of 6 arbitrary notes persists after kill.
8. Looks like Metronoma: housing, 15 themes, ambient, canvas grid.
9. Haptic on lock.
10. Whole app offline.
11. Lock as fast as a good tuner in a quiet room; stable on decaying notes (hold + adaptive threshold).
12. Concert pitch is a **top-level Configuration group**, plus a main-screen chip.

Songs, games, and lessons are **not** required. Simple tuner, same as Metronoma is a simple metronome.

---

## 18. Brand, store, legal

- New name/icon/splash (`npm run generate:icons` in the clone).
- Package ≠ `com.metronoma.app`.
- Microphone privacy text.
- Do not use Fender / BOSS / Peterson / Yousician / GuitarTuna trademarks in the UI.
- Tuning names (Drop D, DADGAD) are generic.
- “Diapason normal” / ISO 16 are historical/standards terms — fine to teach.

---

## 19. v1 cut line (ship this, then more)

**v1 MUST ship**

- Auto / Manual / Chromatic  
- Guitar 6 (full §9.1 MUST tables) + 7-string standard + 12-string standard + bass 4/5 + uke GCEA/low G + chromatic  
- Custom tunings  
- A4 300–600 @ 0.1 Hz + all named presets including **435** + live calibrate  
- Needle + strobe + LED + canvas driven by PitchFrame  
- Themes + ambient + haptics  
- Capo, left-handed, cents, Hz  
- Noise gate, in-tune window, reference tone  
- Persistence, reset  
- **No ads / IAP / accounts** (same as Metronoma)

Later drops (still the same app, still nothing gated): remaining instruments, historical temperaments, spectrum, intonation helper, saved rigs. Polyphonic / USB / watch can wait.  

---

## 20. Appendix A — Pitch math (implement exactly)

```text
MIDI_A4 = 69
f(midi) = a4Hz * 2^((midi - 69) / 12)

midiFromHz(hz) = 69 + 12 * log2(hz / a4Hz)

nearestMidi = round(midiFromHz)
cents = 1200 * log2(hz / f(nearestMidi))     // chromatic
centsToTarget = 1200 * log2(hz / targetHz)   // auto/manual

capo: targetMidi += capo
transpose: targetMidi += transpose
voicing: targetHz *= 2^(offsetCents / 1200)
```

Temperament: add pitch-class offset (cents) after 12-TET, before voicing, or as specified in code comments (pick one order and unit-test it).

---

## 21. Appendix B — Standard frequencies at A4 = 440 Hz

Guitar standard (rounded, for tests):

| String | Note | Hz |
|--------|------|-----|
| 6 | E2 | 82.4069 |
| 5 | A2 | 110.0000 |
| 4 | D3 | 146.8324 |
| 3 | G3 | 196.0000 |
| 2 | B3 | 246.9417 |
| 1 | E4 | 329.6276 |

At **A4 = 435 Hz**, multiply by `435/440` (e.g. E4 ≈ **325.88 Hz**). Tests must include this pair so 435 never silently still uses 440.

---

## 22. Appendix C — Competitor feature matrix (summary)

Competitor columns describe **their** products (including locks). **Tunoma column = always included**, same as Metronoma.

| Capability | GuitarTuna | Fender | BOSS app | gStrings / Cleartune | Peterson | **Tunoma** |
|------------|------------|--------|----------|----------------------|----------|------------|
| Auto + Manual | Yes | Yes | Mostly chromatic | Chromatic-first | Chromatic / guided | Yes |
| Chromatic | Often locked | Yes | Yes | Yes | Yes | **Yes** |
| Alt tunings | Often locked | Many | Few | Custom | Many | **All in picker** |
| Custom tuning | Often locked | Yes | No | Yes | Yes | **Yes** |
| A4 custom | Weak | 420–460 extra | Limited | Yes | Wide | **300–600, 0.1 Hz** |
| 435 / 415 / 432 presets | No | No | Rare | Sometimes | User | **Named presets** |
| Live calibrate | Rare | No | No | Some | Yes | **Yes** |
| Strobe 0.1¢ | No | No | No | Rare | Yes | **Yes** |
| Temperaments | No | No | No | Yes | Yes | **Yes** |
| Cents + Hz | Limited | Extra | Some | Yes | Yes | **Always** |
| Left-handed | Yes | Some | No | No | No | **Yes** |
| Themes / craft UI | Cartoon | Amp brand | Pedal skin | Utilitarian | Specialist | **Metronoma housing** |
| Ads / account / IAP | Yes | Soft | — | Ads on some builds | Paid app | **None (like Metronoma)** |
| Songs / lessons | Yes | Plus | No | No | No | **Out of scope** |

---

## 23. Appendix D — Research sources (non-exhaustive)

- GuitarTuna: guitartuna.com (online tuner, 111 tunings / 15 instruments / 27 guitar), Play Store listing, Yousician support (Auto vs Manual), pricing (Tools/Play/Unlimited), review themes (ads, paywalled tunings).
- Fender Tune: App Store / Play listing; support (chromatic, A4 420–460 Pro Tuner, no sweeteners).
- BOSS Tuner app reviews (TU-3 skin, sensitivity, reference pitch).
- Peterson: StroboClip / V-SAM docs (strobe, sweeteners as *category*, A4 ranges); public discussion of offset *concept* (do not ship their tables).
- gStrings, n-Track, Pano, Cleartune, ChromTuner, Pitched!, Airyware, TonalEnergy user guides (A4 ranges, temperaments, calibrate, notation, C0–C8).
- ISO 16:1975 (A4 = 440 Hz); diapason normal 435 Hz; HIP 415 Hz; orchestral 441–444; scientific pitch ~430.54.
- Pitch DSP: YIN / McLeod MPM; react-native-pitchy; react-native-tuner-engine; Tuneo adaptive YIN writeup.
- Tuning lists: standard references for Drop / Open / DADGAD / 7–8–12 string / bass / uke / violin family / banjo.

---

## 24. Appendix E — Open product questions (decide in the clone, not Metronoma)

1. Final name (Tunoma vs other).
2. Android-only v1 vs iOS in parallel (Metronoma is Android-first).
3. Whether a tiny metronome is in-settings or a link to Metronoma.
4. Exact electric/acoustic **voicing** cent tables after listening tests on real instruments.
5. Default visualizer: Needle Classic (beginner) vs Strobe (flex). Recommendation: **Needle Classic** default, strobe one tap away.

---

*End of spec. Implement in a copy of this codebase. Keep this file in the clone as the living checklist (same role `docs/AUDIT_CONVERSION.md` played for Metronoma).*
