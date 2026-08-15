/**
 * Metronoma icon + splash generator.
 *
 * Renders the brand mark — a classic wooden metronome (case, finial, pivot,
 * tapered pendulum rod, sliding weight block, engraved brass scale arc and a
 * glowing signal-red beat dot) — procedurally via signed-distance fields
 * (no image dependencies) and emits every icon the Expo app + reference need:
 *
 *   assets/icon.png                         Expo app icon 1024
 *   assets/adaptive-icon.png                Expo adaptive foreground 1024
 *   assets/android-icon-foreground.png      Adaptive foreground 1024
 *   assets/android-icon-background.png      Solid wood-dark adaptive bg
 *   assets/android-icon-monochrome.png      Monochrome silhouette 1024
 *   assets/splash-icon.png                  Splash centered mark 1024
 *   assets/splash.png                       Full splash 1284×2778 (#080605)
 *   assets/favicon.png                      Web favicon 48
 *   public/icons/icon-192.png               Reference / archive PWA 192
 *   public/icons/icon-512.png               Reference / archive PWA 512
 *   public/icons/maskable-icon-512.png      Maskable 512
 *
 * Run: npm run generate:icons
 */
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------------------------------------------------------------------
// Scene (all coordinates in a 512x512 space, scaled by the target size)
// ---------------------------------------------------------------------------

const C = {
  // Background tile — iOS-style rounded square (full-bleed for apple/maskable)
  tileR: 112,
  bgStops: [
    [0.0, [0x6f, 0x4c, 0x3d]],
    [0.45, [0x45, 0x2c, 0x20]],
    [1.0, [0x10, 0x08, 0x05]],
  ],
  bgCenter: [256, 168], // radial light source (upper centre)
  bgMaxR: 400,

  // Metronome case — rounded trapezoid (r1 top half-width, r2 bottom, he half-height)
  caseCx: 256,
  caseCy: 300,
  caseR1: 70,
  caseR2: 196,
  caseHe: 190,
  caseCorner: 22,
  caseInset: 12,
  woodStops: [
    [0.0, [0x6b, 0x45, 0x2e]],
    [0.5, [0x3e, 0x26, 0x18]],
    [1.0, [0x1d, 0x10, 0x09]],
  ],
  caseBorder: 5.5,

  // Finial knob on top of the case
  finial: [256, 96],
  finialR: 15,

  // Pendulum pivot (brass hub)
  pivot: [256, 158],
  pivotR: 23,
  pivotStroke: 5,

  // Pendulum swing (rod rotates around pivot)
  swingDeg: 24,
  rodLen: 238,
  rodW0: 9, // half-width at pivot
  rodW1: 4.5, // half-width at weight end (taper)
  weightU: 208, // position of weight along the rod
  weightHalfV: 34, // perpendicular half-width of the weight block
  weightHalfU: 14, // along-rod half-width
  weightCorner: 7,
  weightDotR: 7,

  // Brass scale arc (on the case face, centered on the pivot)
  arcR: 196,
  arcW: 13,
  arcA0: -12,
  arcA1: 74,
  arcTicks: [6, 26, 46, 66],
  tickR0: 164,
  tickR1: 194,
  tickW: 6,

  // Beat indicator (signal-red dot + glow)
  dot: [256, 462],
  dotR: 15,
  dotGlow: 34,

  brassLight: [0xf2, 0xc9, 0x8a],
  brassBase: [0xcd, 0x7f, 0x32],
  brassDark: [0x8c, 0x5a, 0x2b],
  brassShadow: [0x54, 0x34, 0x17],
  signal: [0xe8, 0x4b, 0x3c],
};

const DEG = Math.PI / 180;
const clamp01 = (n) => Math.max(0, Math.min(1, n));

function lerp(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function gradient(stops, t) {
  t = clamp01(t);
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, c0] = stops[i];
    const [t1, c1] = stops[i + 1];
    if (t <= t1) return lerp(c0, c1, (t - t0) / (t1 - t0));
  }
  return stops[stops.length - 1][1];
}

// Signed distance helpers (negative = inside)
function sdRoundRect(px, py, x0, y0, x1, y1, r) {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const hx = (x1 - x0) / 2 - r;
  const hy = (y1 - y0) / 2 - r;
  const qx = Math.abs(px - cx) - hx;
  const qy = Math.abs(py - cy) - hy;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r + Math.min(Math.max(qx, qy), 0);
}
// iq-style trapezoid SDF (r1 top half-width, r2 bottom half-width, he half-height)
function sdTrapezoid(px, py, cx, cy, r1, r2, he) {
  const x = Math.abs(px - cx);
  const y = py - cy;
  const k1x = r2;
  const k1y = he;
  const k2x = r2 - r1;
  const k2y = 2 * he;
  const ca = [x - Math.min(x, y < 0 ? r1 : r2), Math.abs(y) - he];
  const t = clamp01(((k1x - x) * k2x + (k1y - y) * k2y) / (k2x * k2x + k2y * k2y));
  const cb = [x - k1x + k2x * t, y - k1y + k2y * t];
  const s = cb[0] < 0 && ca[1] < 0 ? -1 : 1;
  return s * Math.sqrt(Math.min(ca[0] * ca[0] + ca[1] * ca[1], cb[0] * cb[0] + cb[1] * cb[1]));
}
function sdSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const t = clamp01(((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby));
  return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
}
function sdCircle(px, py, cx, cy, r) {
  return Math.hypot(px - cx, py - cy) - r;
}
// Coverage from signed distance (1 unit of antialiased edge)
const cov = (sd) => clamp01(0.5 - sd);

/**
 * Sample a single pixel. Returns [r,g,b,a].
 * mode: "tile" (rounded-tile favicon), "apple" (full-bleed square, iOS
 * masks it), "maskable" (full-bleed + scaled into the central safe circle so
 * the icon survives Android mask cropping).
 */
function sample(px, py, mode) {
  const s = mode === "maskable" ? 0.65 : 1;
  const fullBleed = mode !== "tile";
  const tx = 256 + (px - 256) * s;
  const ty = 256 + (py - 256) * s;

  let [r, g, b] = [0, 0, 0];
  let a = 0;

  const add = (cr, cg, cb, ca) => {
    if (ca <= 0) return;
    r = cr * ca + r * (1 - ca);
    g = cg * ca + g * (1 - ca);
    b = cb * ca + b * (1 - ca);
    a = ca + a * (1 - ca);
  };

  const vignette = (c, f) => {
    const d = Math.hypot(px - 256, py - 256) / 320;
    const t = clamp01((d - 0.55) / 0.55);
    return lerp(c, [8, 4, 2], f * t);
  };

  // --- Background tile / wood backdrop -------------------------------------
  const bgSd = sdRoundRect(px, py, 0, 0, 512, 512, C.tileR);
  if (fullBleed || bgSd < 0.5) {
    const rad = Math.hypot(tx - C.bgCenter[0], ty - C.bgCenter[1]);
    const col = gradient(C.bgStops, rad / C.bgMaxR);
    add(col[0], col[1], col[2], fullBleed ? 1 : cov(bgSd));
  }

  // --- Soft ambient brass glow behind the metronome ------------------------
  const glowA = cov(Math.hypot(tx - C.pivot[0], ty - C.pivot[1]) - 300) * 0.12;
  if (glowA > 0) add(C.brassBase[0], C.brassBase[1], C.brassBase[2], glowA);

  // --- Pendulum cast shadow (soft dark ellipse below the weight) -----------
  const shU = Math.sin(C.swingDeg * DEG) * (C.weightU + 26);
  const shV = Math.cos(C.swingDeg * DEG) * (C.weightU + 26);
  const shX = C.pivot[0] + shU;
  const shY = C.pivot[1] + shV + 30;
  const shSd = Math.hypot((tx - shX) / 1.15, (ty - shY) / 0.72) - 42;
  const shA = cov(shSd) * 0.4;
  if (shA > 0) add(0, 0, 0, shA);

  // --- Metronome case (rounded trapezoid + brass trim) ---------------------
  const sdf = sdTrapezoid(tx, ty, C.caseCx, C.caseCy, C.caseR1, C.caseR2, C.caseHe);
  const caseSd = sdf - C.caseCorner;
  if (caseSd < 0.5) {
    const wood = gradient(C.woodStops, (ty - (C.caseCy - C.caseHe)) / (2 * C.caseHe));
    add(wood[0], wood[1], wood[2], cov(caseSd));
  }
  // Inset panel line (face edge)
  const panelSd = Math.abs(sdf - (C.caseCorner + C.caseInset)) - 1.6;
  const panelA = cov(panelSd);
  if (panelA > 0) add(C.brassShadow[0], C.brassShadow[1], C.brassShadow[2], panelA);
  // Brass border
  const borderSd = Math.abs(sdf - C.caseCorner) - C.caseBorder / 2;
  const borderA = cov(borderSd);
  if (borderA > 0) {
    const br = lerp(C.brassLight, C.brassDark, clamp01((ty - 110) / 380));
    add(br[0], br[1], br[2], borderA);
  }

  // --- Finial knob ---------------------------------------------------------
  const finSd = sdCircle(tx, ty, C.finial[0], C.finial[1], C.finialR);
  const finA = cov(finSd);
  if (finA > 0) {
    add(C.brassDark[0], C.brassDark[1], C.brassDark[2], finA * 0.35);
    const inner = sdCircle(tx, ty, C.finial[0], C.finial[1], C.finialR - 2.5);
    const fin = lerp(C.brassLight, C.brassBase, clamp01((ty - 80) / 30));
    add(fin[0], fin[1], fin[2], cov(inner));
  }

  // --- Brass scale arc + tick marks (on the case face) ---------------------
  const arcDx = tx - C.pivot[0];
  const arcDy = ty - C.pivot[1];
  const arcDist = Math.hypot(arcDx, arcDy);
  const arcAng = Math.atan2(arcDx, arcDy); // 0 = down, + = clockwise/right
  if (arcAng >= C.arcA0 * DEG && arcAng <= C.arcA1 * DEG) {
    const arcSd = Math.abs(arcDist - C.arcR) - C.arcW / 2;
    const arcA = cov(arcSd);
    if (arcA > 0) {
      const br = lerp(C.brassBase, C.brassDark, clamp01((arcDist - 150) / 80));
      add(br[0], br[1], br[2], arcA);
    }
  }
  for (const deg of C.arcTicks) {
    const ta = deg * DEG;
    const a1 = [C.pivot[0] + Math.sin(ta) * C.tickR0, C.pivot[1] + Math.cos(ta) * C.tickR0];
    const a2 = [C.pivot[0] + Math.sin(ta) * C.tickR1, C.pivot[1] + Math.cos(ta) * C.tickR1];
    const tkA = cov(sdSegment(tx, ty, a1[0], a1[1], a2[0], a2[1]) - C.tickW / 2);
    if (tkA > 0) {
      add(C.brassLight[0], C.brassLight[1], C.brassLight[2], tkA * 0.9);
    }
  }

  // --- Pendulum in its rotated frame (u along rod, v perpendicular) --------
  const dx = tx - C.pivot[0];
  const dy = ty - C.pivot[1];
  const swing = C.swingDeg * DEG;
  const cosS = Math.cos(swing);
  const sinS = Math.sin(swing);
  const u = dx * cosS + dy * sinS;
  const v = -dx * sinS + dy * cosS;

  // Rod (tapered)
  if (u >= -4 && u <= C.rodLen + 4) {
    const w = lerp([C.rodW0, 0, 0], [C.rodW1, 0, 0], clamp01(u / C.rodLen))[0];
    const rodA = cov(Math.abs(v) - w);
    if (rodA > 0) {
      const br = lerp(C.brassLight, C.brassBase, clamp01(u / C.rodLen));
      add(br[0], br[1], br[2], rodA);
    }
  }

  // Sliding weight block (rounded rect perpendicular to the rod)
  const wd = Math.abs(v) - C.weightHalfV;
  const wu = Math.abs(u - C.weightU) - C.weightHalfU;
  const wSd = Math.hypot(Math.max(wd, 0), Math.max(wu, 0)) - C.weightCorner + Math.min(Math.max(wd, wu), 0);
  if (wSd < 0.5) {
    const wa = cov(wSd);
    if (wa > 0) {
      const br = lerp(C.brassLight, C.brassBase, clamp01((v + C.weightHalfV) / (2 * C.weightHalfV)));
      add(br[0], br[1], br[2], wa);
    }
    // slot dot where the rod passes through
    const dotSd = sdCircle(v, u, 0, C.weightU, C.weightDotR);
    const dotA = cov(dotSd);
    if (dotA > 0) add(C.brassShadow[0], C.brassShadow[1], C.brassShadow[2], dotA * 0.85);
  }

  // --- Pivot hub (brass radial with dark rim + screw highlight) ------------
  const pivSd = sdCircle(tx, ty, C.pivot[0], C.pivot[1], C.pivotR);
  const pivA = cov(pivSd);
  if (pivA > 0) {
    add(C.brassShadow[0], C.brassShadow[1], C.brassShadow[2], pivA * 0.3);
    const rim = C.pivotR - C.pivotStroke;
    if (pivSd <= -C.pivotStroke) {
      const hub = lerp(C.brassLight, C.brassDark, clamp01(Math.hypot(tx - C.pivot[0], ty - C.pivot[1]) / rim));
      add(hub[0], hub[1], hub[2], cov(pivSd + C.pivotStroke));
    }
  }

  // --- Beat indicator (signal-red dot + soft glow) -------------------------
  const dDot = Math.hypot(tx - C.dot[0], ty - C.dot[1]);
  const glowA2 = cov(dDot - C.dotGlow) * 0.26;
  if (glowA2 > 0) add(C.signal[0], C.signal[1], C.signal[2], glowA2);
  const ringA = cov(Math.abs(dDot - (C.dotR + 7)) - 2.5);
  if (ringA > 0) add(C.signal[0], C.signal[1], C.signal[2], ringA * 0.35);
  const dotA2 = cov(dDot - C.dotR);
  if (dotA2 > 0) add(C.signal[0], C.signal[1], C.signal[2], dotA2);

  // --- Final vignette for depth + clip to the rounded tile ----------------
  const final = vignette([r, g, b], 0.45);
  const tileA = fullBleed ? 1 : cov(bgSd);
  return [Math.round(final[0]), Math.round(final[1]), Math.round(final[2]), Math.round(a * tileA * 255)];
}

function renderPNG(size, mode = "tile") {
  const buf = Buffer.alloc(size * size * 4);
  const k = 512 / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = sample((x + 0.5) * k, (y + 0.5) * k, mode);
      const o = (y * size + x) * 4;
      buf[o] = r;
      buf[o + 1] = g;
      buf[o + 2] = b;
      buf[o + 3] = a;
    }
  }
  return encodePNG(size, size, buf);
}

// ---------------------------------------------------------------------------
// PNG / ICO encoders (no external dependencies)
// ---------------------------------------------------------------------------

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const t = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 4 + 1);
    raw[row] = 0; // filter: none
    rgba.copy(raw, row + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

function encodeICO(png) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // image count
  const entry = Buffer.alloc(16);
  entry[0] = 32; // width (32)
  entry[1] = 32; // height (32)
  entry[2] = 0; // palette
  entry[3] = 0; // reserved
  entry.writeUInt16LE(1, 4); // planes
  entry.writeUInt16LE(32, 6); // bpp
  entry.writeUInt32LE(png.length, 8); // size
  entry.writeUInt32LE(22, 12); // offset
  return Buffer.concat([header, entry, png]);
}

/** Solid fill PNG (adaptive background / splash plate). */
function renderSolid(width, height, rgb) {
  const buf = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const o = i * 4;
    buf[o] = rgb[0];
    buf[o + 1] = rgb[1];
    buf[o + 2] = rgb[2];
    buf[o + 3] = 255;
  }
  return encodePNG(width, height, buf);
}

/**
 * Full-bleed splash: room bg (#080605) + centered brand mark (apple mode).
 * Matches Expo splash contain layout on dark plate.
 */
function renderSplash(width, height) {
  const bg = [0x08, 0x06, 0x05];
  const buf = Buffer.alloc(width * height * 4);
  const iconSize = Math.round(Math.min(width, height) * 0.48);
  const ox = Math.floor((width - iconSize) / 2);
  const oy = Math.floor((height - iconSize) / 2);
  const k = 512 / iconSize;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4;
      const ix = x - ox;
      const iy = y - oy;
      if (ix >= 0 && iy >= 0 && ix < iconSize && iy < iconSize) {
        const [r, g, b, a] = sample((ix + 0.5) * k, (iy + 0.5) * k, "apple");
        const aa = a / 255;
        buf[o] = Math.round(r * aa + bg[0] * (1 - aa));
        buf[o + 1] = Math.round(g * aa + bg[1] * (1 - aa));
        buf[o + 2] = Math.round(b * aa + bg[2] * (1 - aa));
        buf[o + 3] = 255;
      } else {
        buf[o] = bg[0];
        buf[o + 1] = bg[1];
        buf[o + 2] = bg[2];
        buf[o + 3] = 255;
      }
    }
  }
  return encodePNG(width, height, buf);
}

/** Flat monochrome silhouette for Android themed icons. */
function renderMonochrome(size) {
  const buf = Buffer.alloc(size * size * 4);
  const k = 512 / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [, , , a] = sample((x + 0.5) * k, (y + 0.5) * k, "maskable");
      const o = (y * size + x) * 4;
      // white glyph on transparent — Android tints it
      buf[o] = 255;
      buf[o + 1] = 255;
      buf[o + 2] = 255;
      buf[o + 3] = a > 40 ? 255 : 0;
    }
  }
  return encodePNG(size, size, buf);
}

// ---------------------------------------------------------------------------
// SVG (generated from the same scene constants for visual consistency)
// ---------------------------------------------------------------------------

function arcPoint(deg) {
  const a = deg * DEG;
  return [
    Math.round((C.pivot[0] + Math.sin(a) * C.arcR) * 100) / 100,
    Math.round((C.pivot[1] + Math.cos(a) * C.arcR) * 100) / 100,
  ];
}

// Rounded trapezoid outline as an SVG path (4 quadratic corners)
function roundedTrapezoidPath(cx, cy, r1, r2, he, radius) {
  const top = cy - he;
  const bot = cy + he;
  const xTopL = cx - r1;
  const xTopR = cx + r1;
  const xBotL = cx - r2;
  const xBotR = cx + r2;
  const r = Math.min(radius, he, r1, r2);
  const pts = [
    [xTopL + r, top],
    [xTopR - r, top],
    [xTopR, top + r],
    [xBotR, bot - r],
    [xBotR - r, bot],
    [xBotL + r, bot],
    [xBotL, bot - r],
    [xBotL, top + r],
  ];
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length; i += 2) {
    d += ` Q ${pts[i + 1][0]} ${pts[i + 1][1]} ${pts[(i + 2) % 8][0]} ${pts[(i + 2) % 8][1]}`;
  }
  d += " Z";
  return d;
}

function buildSVG() {
  const p1 = arcPoint(C.arcA0);
  const p2 = arcPoint(C.arcA1);
  const ticks = C.arcTicks.map((deg) => {
    const ta = deg * DEG;
    const x1 = Math.round((C.pivot[0] + Math.sin(ta) * C.tickR0) * 100) / 100;
    const y1 = Math.round((C.pivot[1] + Math.cos(ta) * C.tickR0) * 100) / 100;
    const x2 = Math.round((C.pivot[0] + Math.sin(ta) * C.tickR1) * 100) / 100;
    const y2 = Math.round((C.pivot[1] + Math.cos(ta) * C.tickR1) * 100) / 100;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#f2c98a" stroke-width="6" stroke-linecap="round"/>`;
  }).join("\n    ");

  const rodTop = C.pivot;
  const rodBottom = [
    Math.round((C.pivot[0] + Math.sin(C.swingDeg * DEG) * C.rodLen) * 100) / 100,
    Math.round((C.pivot[1] + Math.cos(C.swingDeg * DEG) * C.rodLen) * 100) / 100,
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6f4c3d"/>
      <stop offset="0.45" stop-color="#452c20"/>
      <stop offset="1" stop-color="#100805"/>
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6b452e"/>
      <stop offset="0.5" stop-color="#3e2618"/>
      <stop offset="1" stop-color="#1d1009"/>
    </linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f2c98a"/>
      <stop offset="0.5" stop-color="#cd7f32"/>
      <stop offset="1" stop-color="#8c5a2b"/>
    </linearGradient>
    <radialGradient id="pivot" cx="0.35" cy="0.35" r="0.9">
      <stop offset="0" stop-color="#f2c98a"/>
      <stop offset="0.7" stop-color="#cd7f32"/>
      <stop offset="1" stop-color="#8c5a2b"/>
    </radialGradient>
  </defs>
  <rect x="0" y="0" width="512" height="512" rx="112" fill="url(#bg)"/>
  <path d="${roundedTrapezoidPath(C.caseCx, C.caseCy, C.caseR1, C.caseR2, C.caseHe, C.caseCorner)}" fill="url(#wood)" stroke="#8c5a2b" stroke-width="5.5" stroke-linejoin="round"/>
  <g opacity="0.45">
    <path d="${roundedTrapezoidPath(C.caseCx, C.caseCy, C.caseR1 - 8, C.caseR2 - 8, C.caseHe - 8, C.caseCorner - 6)}" fill="none" stroke="#543417" stroke-width="1.6"/>
  </g>
  <path d="M ${p1[0]} ${p1[1]} A ${C.arcR} ${C.arcR} 0 0 1 ${p2[0]} ${p2[1]}" stroke="#8c5a2b" stroke-width="13" stroke-linecap="round" fill="none"/>
  ${ticks}
  <g transform="rotate(${C.swingDeg} 256 158)">
    <path d="M ${rodTop[0]} ${rodTop[1]} L ${rodBottom[0]} ${rodBottom[1]}" stroke="url(#brass)" stroke-width="9" stroke-linecap="round"/>
    <rect x="${C.pivot[0] - C.weightHalfV}" y="${C.pivot[1] + C.weightU - C.weightHalfU}" width="${2 * C.weightHalfV}" height="${2 * C.weightHalfU}" rx="${C.weightCorner}" fill="url(#brass)"/>
    <circle cx="${C.pivot[0]}" cy="${C.pivot[1] + C.weightU}" r="${C.weightDotR}" fill="#543417"/>
  </g>
  <circle cx="256" cy="158" r="23" fill="url(#pivot)" stroke="#543417" stroke-width="5"/>
  <circle cx="256" cy="96" r="12.5" fill="url(#pivot)" stroke="#543417" stroke-width="2.5"/>
  <circle cx="256" cy="462" r="34" fill="#e84b3c" opacity="0.26"/>
  <circle cx="256" cy="462" r="22" fill="none" stroke="#e84b3c" stroke-width="5" opacity="0.35"/>
  <circle cx="256" cy="462" r="15" fill="#e84b3c"/>
</svg>
`;
}

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

const targets = [
  // Expo native assets (repo root)
  { file: "assets/icon.png", write: () => renderPNG(1024, "apple") },
  { file: "assets/adaptive-icon.png", write: () => renderPNG(1024, "maskable") },
  { file: "assets/android-icon-foreground.png", write: () => renderPNG(1024, "maskable") },
  { file: "assets/android-icon-background.png", write: () => renderSolid(1024, 1024, [0x08, 0x06, 0x05]) },
  { file: "assets/android-icon-monochrome.png", write: () => renderMonochrome(1024) },
  { file: "assets/splash-icon.png", write: () => renderPNG(1024, "apple") },
  { file: "assets/splash.png", write: () => renderSplash(1284, 2778) },
  { file: "assets/favicon.png", write: () => renderPNG(48) },
  // Reference / archive PWA (kept in sync)
  { file: "public/icons/icon-192.png", write: () => renderPNG(192) },
  { file: "public/icons/icon-512.png", write: () => renderPNG(512) },
  { file: "public/icons/maskable-icon-512.png", write: () => renderPNG(512, "maskable") },
  { file: "public/icons/icon.svg", write: () => buildSVG() },
];

for (const t of targets) {
  const data = t.write();
  const out = join(ROOT, t.file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, data);
  console.log(`✓ ${t.file} (${(Buffer.byteLength(data) / 1024).toFixed(1)} KB)`);
}
console.log("Icons generated.");
