<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Metronoma — Precision Metronome Migration

## Mission

- `public/reference.html` (1441 lines, single-file vanilla JS/CSS/Web Audio) is the **source of truth**. Migrate it 1:1 into this Next.js 16 App Router project: identical UI, behavior, features, CSS values, and class names. No deviations or "improvements."
- Use a modular component-based structure; decompose by feature into root `components/`. **Every file must stay under 1000 lines.** Keep file/dir names organized and descriptive.
- `CLAUDE.md` is just `@AGENTS.md` — this file is the single instruction source; don't duplicate guidance elsewhere.

## Commands

- `npm run dev` — dev server. Migration target renders at `/`; reference is served unchanged at `/reference.html` (compare against it while porting).
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`, runs over whole repo).
- `npm run build` — production build + typecheck.
- No test suite exists.

## Conventions & gotchas

- No `src/` dir: App Router lives at root `app/`, components go in root `components/`. Path alias `@/*` → repo root (`tsconfig.json`), so import via `@/components/...`.
- Tailwind v4, CSS-first (`@import "tailwindcss"` in `app/globals.css`, `@tailwindcss/postcss` plugin, no `tailwind.config`). The reference carries ~1200 lines of bespoke CSS keyed off CSS custom properties; port selectors and values exactly.
- The whole app is client-side (Web Audio `AudioContext`, canvas 2D, `navigator.vibrate`, `requestAnimationFrame`). Components touching these need `"use client"`.
- Theming is done by swapping CSS variables on `body[data-theme="..."]` (9 themes). That attribute must be set on `document.body` via a client effect — React state alone won't retheme the page.
- Reference fonts are Google Fonts `Playfair Display` + `JetBrains Mono`, plus Font Awesome 6.4 via CDN. Use `next/font` for the Google fonts; Font Awesome has no `next/font` support — keep the CDN `<link>` in the layout `<head>`.
- Match the reference head/viewport: `maximum-scale=1.0, user-scalable=no, viewport-fit=cover` (set via the layout's `viewport` export), `100dvh` layout, and the 400×780 phone shell on `min-width: 600px`.
- `app/layout.tsx` uses this version's typed layout props (`LayoutProps<"/">` from `next`) — read `node_modules/next/dist/docs/01-app/01-getting-started/` (esp. `css`, `fonts`, `server-and-client-components`) before writing routes.

## Feature inventory to port (nothing may be dropped)

- Lookahead Web Audio scheduler; 4 sound presets (analog/digital/wood/clave); separate accent & regular volumes; haptics via `navigator.vibrate`.
- 3 DOM visualizers — pendulum (4 styles), chronograph (3 styles), LED (3 styles) — plus 18 canvas effects (sine, pulse, equalizer, ecg, waves, parade, cymatics, bounce, rain, fire, bubbles, starfield, orbit, burst, spiral, hearts, stars, dust).
- Tap tempo; tempo slider 40–240; tempo markings (Largo→Prestissimo); time signatures 1/4–12/8 including the "More" popover.
- Settings panel: mechanical visualizer + canvas effect + style pickers, 9 theme swatches, ambient light modes (pulse/rgb/static/off + custom color picker), accent downbeat, pendulum motion, haptics toggles, swing angle slider.
- Keyboard: Space = play/pause, Esc = close settings/popover.
