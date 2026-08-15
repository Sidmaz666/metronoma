import {
  Circle,
  Group,
  Line,
  Path,
  RadialGradient,
  Rect,
  Skia,
  vec,
} from "@shopify/react-native-skia";
import type { ReactNode } from "react";
import {
  hash01,
  hexWithAlpha,
  type CanvasFrame,
  type ParticleStyle,
} from "./types";

function heartPath(x: number, y: number, size: number) {
  const path = Skia.Path.Make();
  const s = size / 30;
  path.moveTo(x, y - 10 * s);
  path.cubicTo(x - 10 * s, y - 20 * s, x - 20 * s, y - 10 * s, x, y + 10 * s);
  path.cubicTo(x + 20 * s, y - 10 * s, x + 10 * s, y - 20 * s, x, y - 10 * s);
  path.close();
  return path;
}

function renderRain(frame: CanvasFrame): ReactNode {
  const { w, h, continuousBeat, baseColor } = frame;
  const count = 40;
  return (
    <Group>
      {Array.from({ length: count }, (_, i) => {
        const seed = i * 17.13;
        const speed = 3 + hash01(seed) * 4;
        const x = hash01(seed + 1) * w;
        const travel = continuousBeat * speed * 18 + hash01(seed + 2) * h;
        const y = ((travel % (h + 30)) + h + 30) % (h + 30) - 10;
        return (
          <Line
            key={i}
            p1={vec(x, y)}
            p2={vec(x, y - 10)}
            color={baseColor}
            strokeWidth={2}
            opacity={0.85}
          />
        );
      })}
    </Group>
  );
}

function renderCandle(frame: CanvasFrame): ReactNode {
  const { h, cx, continuousBeat, accentPulse, signalColor, baseColor } = frame;
  const candleX = cx;
  const candleY = h - 60;
  const flameHeight = 40 + accentPulse * 30;
  const flickerX =
    Math.sin(continuousBeat * 10) * 3 + Math.sin(continuousBeat * 23) * 2;
  const tipX = candleX + flickerX;
  const tipY = candleY - 10;
  const flame = Skia.Path.Make();
  flame.moveTo(0, 0);
  flame.cubicTo(15, 15, -15, 15, 0, -flameHeight);
  flame.close();

  const smokeCount = 8;
  return (
    <Group>
      <Rect
        x={candleX - 10}
        y={candleY}
        width={20}
        height={60}
        color={hexWithAlpha(baseColor, "80")}
      />
      <Line
        p1={vec(candleX, candleY)}
        p2={vec(candleX, candleY - 10)}
        color="#333333"
        strokeWidth={2}
      />
      <Group transform={[{ translateX: tipX }, { translateY: tipY }]}>
        <Path path={flame}>
          <RadialGradient
            c={vec(0, -flameHeight / 2)}
            r={flameHeight}
            colors={["#ffffff", signalColor, hexWithAlpha(baseColor, "00")]}
            positions={[0, 0.4, 1]}
          />
        </Path>
      </Group>
      {Array.from({ length: smokeCount }, (_, i) => {
        const seed = i * 9.1 + Math.floor(continuousBeat * 2);
        const age = (continuousBeat * 0.35 + hash01(seed)) % 1;
        const sx =
          tipX +
          (hash01(seed + 1) - 0.5) * 8 +
          Math.sin(age * 10) * 6;
        const sy = tipY - flameHeight - age * 50;
        const r = 2 + age * 6;
        return (
          <Circle
            key={i}
            cx={sx}
            cy={sy}
            r={r}
            color="#aaaaaa"
            opacity={(1 - age) * 0.3}
          />
        );
      })}
    </Group>
  );
}

function renderBubbles(frame: CanvasFrame): ReactNode {
  const { w, h, continuousBeat, baseColor, accentPulse, isAccentBeat, signalColor } =
    frame;
  const count = 18;
  const color = isAccentBeat && accentPulse > 0.4 ? signalColor : baseColor;
  return (
    <Group>
      {Array.from({ length: count }, (_, i) => {
        const seed = i * 23.7;
        const r = 5 + hash01(seed) * 10;
        const speed = 1 + hash01(seed + 1) * 2;
        const xBase = hash01(seed + 2) * w;
        const travel = continuousBeat * speed * 14 + hash01(seed + 3) * h;
        const y = h - ((travel % (h + 40)) % (h + 40));
        const x = xBase + Math.sin(y * 0.05) * 8;
        return (
          <Circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            color={color}
            style="stroke"
            strokeWidth={2}
            opacity={0.55}
          />
        );
      })}
    </Group>
  );
}

function renderWarp(frame: CanvasFrame): ReactNode {
  const { w, h, cx, cy, continuousBeat, accentPulse, baseColor, isAccentBeat, signalColor } =
    frame;
  const maxR = Math.hypot(w, h) / 2;
  const count = 48;
  const color = isAccentBeat && accentPulse > 0.5 ? signalColor : baseColor;
  return (
    <Group>
      {Array.from({ length: count }, (_, i) => {
        const seed = i * 11.3;
        const angle = hash01(seed) * Math.PI * 2;
        const speed = 0.5 + hash01(seed + 1) * 2;
        const r =
          ((continuousBeat * speed * 40 + hash01(seed + 2) * maxR) % maxR);
        const boost = 1 + accentPulse * 2;
        const r2 = Math.max(0, r - speed * 4 * boost);
        const x1 = cx + Math.cos(angle) * r * boost;
        const y1 = cy + Math.sin(angle) * r * boost;
        const x2 = cx + Math.cos(angle) * r2;
        const y2 = cy + Math.sin(angle) * r2;
        return (
          <Line
            key={i}
            p1={vec(x1, y1)}
            p2={vec(x2, y2)}
            color={color}
            strokeWidth={2}
            opacity={0.9}
          />
        );
      })}
    </Group>
  );
}

function renderOrbit(frame: CanvasFrame): ReactNode {
  const {
    cx,
    cy,
    continuousBeat,
    beatNum,
    metalDark,
    signalColor,
    baseColor,
    beatsPerMeasure,
  } = frame;
  const beats = Math.max(1, beatsPerMeasure);
  return (
    <Group>
      <Circle
        cx={cx}
        cy={cy}
        r={50}
        color={metalDark}
        style="stroke"
        strokeWidth={2}
      />
      {Array.from({ length: beats }, (_, i) => {
        const angle =
          (continuousBeat / beats + i / beats) * Math.PI * 2;
        const x = cx + Math.cos(angle) * 50;
        const y = cy + Math.sin(angle) * 50;
        const active = i === beatNum;
        return (
          <Circle
            key={i}
            cx={x}
            cy={y}
            r={active ? 12 : 8}
            color={active ? signalColor : baseColor}
          />
        );
      })}
    </Group>
  );
}

function renderBurst(frame: CanvasFrame): ReactNode {
  const { cx, cy, beatPhase, isAccentBeat, signalColor, baseColor } = frame;
  const color = isAccentBeat ? signalColor : baseColor;
  const life = 1 - beatPhase;
  const count = 20;
  return (
    <Group>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const dist = beatPhase * 120;
        return (
          <Circle
            key={i}
            cx={cx + Math.cos(angle) * dist}
            cy={cy + Math.sin(angle) * dist}
            r={4}
            color={color}
            opacity={Math.max(0, life)}
          />
        );
      })}
    </Group>
  );
}

function renderSpiral(frame: CanvasFrame): ReactNode {
  const { cx, cy, w, h, continuousBeat, isAccentBeat, signalColor, baseColor } =
    frame;
  const path = Skia.Path.Make();
  const rotations = 5;
  const points = 100;
  for (let i = 0; i <= points; i++) {
    const t = i / points;
    const angle = t * Math.PI * 2 * rotations + continuousBeat;
    const r = t * (Math.min(w, h) / 2 - 20);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  }
  return (
    <Path
      path={path}
      color={isAccentBeat ? signalColor : baseColor}
      style="stroke"
      strokeWidth={3}
    />
  );
}

function renderHearts(frame: CanvasFrame): ReactNode {
  const { cx, cy, accentPulse, isAccentBeat, signalColor, baseColor, beatPhase, continuousBeat } =
    frame;
  const heartScale = 1 + accentPulse * 0.5;
  const main = heartPath(0, 0, 40);
  const floaters = 6;
  return (
    <Group>
      <Group
        transform={[
          { translateX: cx },
          { translateY: cy },
          { scale: heartScale },
        ]}
      >
        <Path
          path={main}
          color={isAccentBeat ? signalColor : baseColor}
        />
      </Group>
      {Array.from({ length: floaters }, (_, i) => {
        const beat = Math.floor(continuousBeat) - i;
        const age = beatPhase + i * 0.12;
        const local = ((age % 1) + 1) % 1;
        const seed = beat * 7.3 + i;
        const x = cx + (hash01(seed) - 0.5) * 40 + (hash01(seed + 1) - 0.5) * 40 * local;
        const y = cy - local * 80;
        const life = 1 - local;
        if (life <= 0.05) return null;
        return (
          <Path
            key={i}
            path={heartPath(x, y, 10)}
            color={signalColor}
            opacity={life}
          />
        );
      })}
    </Group>
  );
}

function renderStars(frame: CanvasFrame): ReactNode {
  const {
    w,
    h,
    continuousBeat,
    accentPulse,
    isAccentBeat,
    signalColor,
    baseColor,
    beatPhase,
    bpm,
  } = frame;
  const starCount = Math.max(12, Math.round((w * h) / 3000));
  const beatPulse = accentPulse * (isAccentBeat ? 1 : 0.5);
  const streakCount = isAccentBeat ? 2 : 1;
  const beatDuration = 60 / Math.max(1, bpm);
  const beatIndex = Math.floor(continuousBeat);

  return (
    <Group>
      {Array.from({ length: starCount }, (_, i) => {
        const seed = i * 97.13;
        const depth = 0.5 + hash01(seed) * 1.1;
        const x = hash01(seed + 1) * w;
        const y = hash01(seed + 2) * h;
        const twinkle = continuousBeat * 2.5 + hash01(seed + 3) * Math.PI * 2;
        const shimmer = 0.6 + 0.4 * Math.sin(twinkle);
        const baseR = (0.6 + hash01(seed + 4) * 1.2) * depth;
        const r = baseR * depth * (0.8 + beatPulse * 1.2);
        return (
          <Circle
            key={`t-${i}`}
            cx={x}
            cy={y}
            r={Math.max(0.5, r)}
            color={isAccentBeat && beatPulse > 0.5 ? signalColor : baseColor}
            opacity={Math.min(1, 0.35 + shimmer * 0.4 + beatPulse * 0.6)}
          />
        );
      })}
      {Array.from({ length: streakCount }, (_, s) => {
        const seed = beatIndex * 31.7 + s * 5.9;
        const edge = Math.floor(hash01(seed) * 4);
        let startX: number;
        let startY: number;
        if (edge === 0) {
          startX = 0;
          startY = 0;
        } else if (edge === 1) {
          startX = w;
          startY = 0;
        } else if (edge === 2) {
          startX = hash01(seed + 1) * w;
          startY = 0;
        } else {
          startX = hash01(seed + 1) * w;
          startY = h;
        }
        const targetX = startX + (hash01(seed + 2) - 0.5) * w;
        const targetY = h * (0.2 + hash01(seed + 3) * 0.6);
        const dx = targetX - startX;
        const dy = targetY - startY;
        const dist = Math.hypot(dx, dy) || 1;
        const speed = dist / Math.max(beatDuration, 0.25);
        // Progress through the beat (shooting star travels during beatPhase).
        const t = beatPhase;
        const x = startX + (dx / dist) * speed * t * beatDuration;
        const y = startY + (dy / dist) * speed * t * beatDuration;
        const vx = (dx / dist) * speed;
        const vy = (dy / dist) * speed;
        const tailX = x - vx * 0.08;
        const tailY = y - vy * 0.08;
        const color = isAccentBeat ? signalColor : baseColor;
        const head = 1 - beatPhase;
        return (
          <Group key={`s-${s}`} opacity={0.9}>
            <Line
              p1={vec(x, y)}
              p2={vec(tailX, tailY)}
              color={color}
              strokeWidth={2}
              opacity={0.5}
            />
            <Circle cx={x} cy={y} r={2.5 + head} color={color} />
          </Group>
        );
      })}
    </Group>
  );
}

function renderDust(frame: CanvasFrame): ReactNode {
  const { cx, cy, beatPhase, signalColor } = frame;
  const count = 15;
  const life = Math.max(0, 1 - beatPhase * 3.5);
  return (
    <Group>
      {Array.from({ length: count }, (_, i) => {
        const angle = hash01(i * 4.2 + Math.floor(frame.continuousBeat) * 0.1) * Math.PI * 2;
        const speed = 1 + hash01(i * 2.1 + 3) * 3;
        const dist = beatPhase * speed * 90;
        const r = 2 + hash01(i + 9) * 3;
        return (
          <Circle
            key={i}
            cx={cx + Math.cos(angle) * dist}
            cy={cy + Math.sin(angle) * dist}
            r={r}
            color={signalColor}
            opacity={life}
          />
        );
      })}
    </Group>
  );
}

function renderRipple(frame: CanvasFrame): ReactNode {
  const { cx, cy, w, h, beatPhase, isAccentBeat, signalColor, baseColor, continuousBeat } =
    frame;
  const maxR = Math.hypot(w, h) / 2;
  const rings = 4;
  return (
    <Group>
      {Array.from({ length: rings }, (_, i) => {
        // Stagger rings across recent beat fractions (deterministic spawn).
        const age = (beatPhase + i * 0.22 + (Math.floor(continuousBeat) % 2) * 0.05) % 1;
        const r = age * maxR * 0.55;
        const life = 1 - age;
        return (
          <Circle
            key={i}
            cx={cx}
            cy={cy}
            r={Math.max(0.5, r)}
            color={isAccentBeat && i === 0 ? signalColor : baseColor}
            style="stroke"
            strokeWidth={2}
            opacity={life}
          />
        );
      })}
    </Group>
  );
}

export function renderParticleEffect(
  style: ParticleStyle,
  frame: CanvasFrame,
): ReactNode {
  switch (style) {
    case "Rain":
      return renderRain(frame);
    case "Candle":
      return renderCandle(frame);
    case "Bubbles":
      return renderBubbles(frame);
    case "Warp":
      return renderWarp(frame);
    case "Orbit":
      return renderOrbit(frame);
    case "Burst":
      return renderBurst(frame);
    case "Spiral":
      return renderSpiral(frame);
    case "Hearts":
      return renderHearts(frame);
    case "Stars":
      return renderStars(frame);
    case "Dust":
      return renderDust(frame);
    case "Ripple":
      return renderRipple(frame);
    default:
      return renderSpiral(frame);
  }
}
