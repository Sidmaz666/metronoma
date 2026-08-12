import type { CanvasFrame, Particle } from "./types";

function expandHex(hex: string): string {
  return hex.startsWith("#") && hex.length === 4
    ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
    : hex;
}

// Append a 2-digit hex alpha (00-ff) to a 3- or 6-digit #rgb/#rrggbb string.
function hexWithAlpha(hex: string, alpha: string): string {
  return expandHex(hex) + alpha;
}

export const MATH_STYLES = [
  "Sine",
  "Pulse",
  "Equalizer",
  "Cardio",
  "Waves",
  "March",
  "Cymatics",
  "Bounce",
];

export function isMathStyle(style: string): boolean {
  return MATH_STYLES.includes(style);
}

export function renderMath(ctx: CanvasRenderingContext2D, frame: CanvasFrame): void {
  switch (frame.state.canvasStyle) {
    case "Sine":
      renderSine(ctx, frame);
      break;
    case "Pulse":
      renderPulse(ctx, frame);
      break;
    case "Equalizer":
      renderEqualizer(ctx, frame);
      break;
    case "Cardio":
      renderCardio(ctx, frame);
      break;
    case "Waves":
      renderWaves(ctx, frame);
      break;
    case "March":
      renderMarch(ctx, frame);
      break;
    case "Cymatics":
      renderCymatics(ctx, frame);
      break;
    case "Bounce":
      renderBounce(ctx, frame);
      break;
  }
}

function renderSine(ctx: CanvasRenderingContext2D, frame: CanvasFrame): void {
  const { w, h, continuousBeat, accentPulse, isAccentBeat, signalColor, baseColor } = frame;
  const numLines = 20;
  const spacing = h / numLines;
  for (let i = 0; i < numLines; i++) {
    ctx.beginPath();
    const y = i * spacing;
    for (let x = 0; x <= w; x += 5) {
      const amp = 20 + accentPulse * (isAccentBeat ? 40 : 20);
      const offset = Math.sin(x * 0.02 + continuousBeat * 2 + i * 0.2) * amp;
      ctx.lineTo(x, y + offset);
    }
    ctx.strokeStyle = isAccentBeat ? hexWithAlpha(signalColor, "80") : hexWithAlpha(baseColor, "60");
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function renderPulse(ctx: CanvasRenderingContext2D, frame: CanvasFrame): void {
  const { w, h, cx, cy, beatPhase, baseColor, signalColor } = frame;
  const beats = frame.state.beatsPerMeasure;
  const maxR = Math.hypot(w, h) / 2;
  for (let i = 0; i < beats; i++) {
    const localPhase = (beatPhase + i / beats) % 1;
    const r = localPhase * maxR;
    const alpha = (1 - localPhase) * 0.8;
    ctx.strokeStyle = i === 0 && frame.state.accent ? signalColor : baseColor;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function renderEqualizer(ctx: CanvasRenderingContext2D, frame: CanvasFrame): void {
  const { w, h, continuousBeat, accentPulse, isAccentBeat, signalColor, baseColor } = frame;
  const numBars = 32;
  const barWidth = w / numBars - 2;
  for (let i = 0; i < numBars; i++) {
    const baseHeight = Math.abs(Math.sin(i * 0.2 + continuousBeat * 2)) * 50;
    const beatHeight = accentPulse * (isAccentBeat ? 150 : 100);
    const barH = baseHeight + beatHeight * Math.random();
    const x = i * (barWidth + 2);
    ctx.fillStyle = isAccentBeat && accentPulse > 0.3 ? signalColor : baseColor;
    ctx.fillRect(x, h - barH, barWidth, barH);
  }
}

function renderCardio(ctx: CanvasRenderingContext2D, frame: CanvasFrame): void {
  const { w, cy, continuousBeat, beatPhase, isAccentBeat, signalColor, baseColor } = frame;
  ctx.strokeStyle = isAccentBeat && beatPhase < 0.1 ? signalColor : baseColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 0; x < w; x++) {
    let y = cy;
    const localPhase = ((continuousBeat - x / 100) % 1 + 1) % 1;
    if (localPhase < 0.02) y = cy - 80 * (isAccentBeat ? 1.5 : 1);
    else if (localPhase < 0.04) y = cy + 80 * (isAccentBeat ? 1.5 : 1);
    else if (localPhase < 0.06) y = cy - 40 * (isAccentBeat ? 1.5 : 1);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function renderWaves(ctx: CanvasRenderingContext2D, frame: CanvasFrame): void {
  const { w, h, cy, continuousBeat, accentPulse, isAccentBeat, signalColor, baseColor } = frame;
  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 5) {
      const amp = 20 + layer * 10 + accentPulse * (isAccentBeat ? 60 : 30);
      const y = cy + 50 + layer * 20 + Math.sin(x * (0.02 - layer * 0.005) + continuousBeat * (2 + layer)) * amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
ctx.fillStyle = isAccentBeat ? hexWithAlpha(signalColor, "40") : hexWithAlpha(baseColor, "30");
ctx.fill();
ctx.strokeStyle = isAccentBeat ? signalColor : hexWithAlpha(baseColor, "aa");
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function renderMarch(ctx: CanvasRenderingContext2D, frame: CanvasFrame): void {
  const { cx, cy, continuousBeat, isAccentBeat, signalColor, baseColor } = frame;
  const x = cx;
  const phase = continuousBeat * Math.PI * 2;
  const bounce = Math.abs(Math.sin(phase)) * 15;
  const y = cy - bounce;
  ctx.strokeStyle = baseColor;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  const legAngle = Math.sin(phase) * 0.8;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(legAngle) * 30, y + 50);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - Math.sin(legAngle) * 30, y + 50);
  ctx.stroke();
  ctx.fillStyle = isAccentBeat ? signalColor : baseColor;
  ctx.fillRect(x - 15, y - 40, 30, 40);
  ctx.beginPath();
  ctx.arc(x, y - 50, 15, 0, Math.PI * 2);
  ctx.fill();
  const armAngle = -Math.sin(phase) * 0.6;
  ctx.beginPath();
  ctx.moveTo(x, y - 30);
  ctx.lineTo(x + Math.sin(armAngle) * 35, y - 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y - 30);
  ctx.lineTo(x - Math.sin(armAngle) * 35, y - 10);
  ctx.stroke();
}

function renderCymatics(ctx: CanvasRenderingContext2D, frame: CanvasFrame): void {
  const { w, h, cx, cy, continuousBeat, accentPulse, isAccentBeat, signalColor, baseColor } = frame;
  const gridSize = 15;
  const maxAmp = 5 + accentPulse * 15;
  for (let gx = 0; gx < w; gx += gridSize) {
    for (let gy = 0; gy < h; gy += gridSize) {
      const dist = Math.hypot(gx - cx, gy - cy);
      const wave = Math.sin(dist * 0.1 - continuousBeat * Math.PI * 2);
      const offset = wave * maxAmp;
      const size = 3 + Math.abs(offset * 0.2);
      ctx.fillStyle = isAccentBeat && Math.abs(wave) > 0.8 ? signalColor : baseColor;
      ctx.globalAlpha = 0.6 + Math.abs(wave) * 0.4;
      ctx.fillRect(gx + offset, gy + offset, size, size);
    }
  }
  ctx.globalAlpha = 1;
}

function renderBounce(ctx: CanvasRenderingContext2D, frame: CanvasFrame): void {
  const { w, cx, cy, beatPhase, isAccentBeat, signalColor, baseColor } = frame;
  const groundY = cy + 80;
  const apexY = cy - 100;
  const ballY = groundY - Math.sin(beatPhase * Math.PI) * (groundY - apexY);
  const squash = beatPhase < 0.05 || beatPhase > 0.95 ? 0.6 : 1;
  const stretch = 1 + (1 - squash) * 0.5;

  const groundLineY = groundY + 30;
  const heightRatio = (groundY - ballY) / (groundY - apexY);
  const shadowScale = 1 - heightRatio * 0.55;
  ctx.save();
  ctx.globalAlpha = 0.35 - heightRatio * 0.28;
  ctx.fillStyle = isAccentBeat ? signalColor : baseColor;
  ctx.beginPath();
  ctx.ellipse(cx, groundLineY, 34 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = isAccentBeat ? signalColor : baseColor;
  ctx.save();
  ctx.translate(cx, ballY);
  ctx.scale(stretch, squash);
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = hexWithAlpha(baseColor, "50");
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundLineY);
  ctx.lineTo(w, groundLineY);
  ctx.stroke();
}

export function renderCandle(ctx: CanvasRenderingContext2D, frame: CanvasFrame, particles: Particle[]): void {
  const { h, cx, continuousBeat, accentPulse, signalColor, baseColor } = frame;
  const candleX = cx;
  const candleY = h - 60;
  ctx.fillStyle = hexWithAlpha(baseColor, "80");
  ctx.fillRect(candleX - 10, candleY, 20, 60);
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(candleX, candleY);
  ctx.lineTo(candleX, candleY - 10);
  ctx.stroke();
  const flameHeight = 40 + accentPulse * 30;
  const flickerX = Math.sin(continuousBeat * 10) * 3 + Math.sin(continuousBeat * 23) * 2;
  ctx.save();
  ctx.translate(candleX + flickerX, candleY - 10);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(15, 15, -15, 15, 0, -flameHeight);
  ctx.closePath();
  const gradient = ctx.createRadialGradient(0, -flameHeight / 2, 5, 0, -flameHeight / 2, flameHeight);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.4, signalColor);
  gradient.addColorStop(1, hexWithAlpha(baseColor, "00"));
  ctx.fillStyle = gradient;
  ctx.shadowBlur = 20;
  ctx.shadowColor = signalColor;
  ctx.fill();
  ctx.restore();
  if (Math.random() < 0.4) {
    particles.push({
      x: candleX + flickerX,
      y: candleY - 10 - flameHeight,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -0.5 - Math.random() * 0.5,
      r: 2,
      life: 1,
      color: "#aaaaaa",
      style: "smoke",
    });
  }
  particles.forEach((p) => {
    if (p.style === "smoke") {
      p.x += (p.vx ?? 0) + Math.sin(p.life * 10) * 0.5;
      p.y += p.vy ?? 0;
      p.r = (p.r ?? 0) + 0.1;
      p.life -= 0.005;
      ctx.globalAlpha = p.life * 0.3;
      ctx.fillStyle = "#aaaaaa";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.globalAlpha = 1;
}
