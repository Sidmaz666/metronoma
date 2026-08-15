import {
  Circle,
  Group,
  Line,
  Oval,
  Path,
  Rect,
  Skia,
  vec,
} from "@shopify/react-native-skia";
import type { ReactNode } from "react";
import {
  hash01,
  hexWithAlpha,
  type CanvasFrame,
  type MathStyle,
} from "./types";

function buildSinePaths(frame: CanvasFrame): ReturnType<typeof Skia.Path.Make>[] {
  const { w, h, continuousBeat, accentPulse, isAccentBeat } = frame;
  const numLines = 20;
  const spacing = h / numLines;
  const paths: ReturnType<typeof Skia.Path.Make>[] = [];
  for (let i = 0; i < numLines; i++) {
    const path = Skia.Path.Make();
    const y = i * spacing;
    for (let x = 0; x <= w; x += 5) {
      const amp = 20 + accentPulse * (isAccentBeat ? 40 : 20);
      const offset = Math.sin(x * 0.02 + continuousBeat * 2 + i * 0.2) * amp;
      if (x === 0) path.moveTo(x, y + offset);
      else path.lineTo(x, y + offset);
    }
    paths.push(path);
  }
  return paths;
}

function renderSine(frame: CanvasFrame): ReactNode {
  const { isAccentBeat, signalColor, baseColor } = frame;
  const paths = buildSinePaths(frame);
  const color = isAccentBeat
    ? hexWithAlpha(signalColor, "80")
    : hexWithAlpha(baseColor, "60");
  return (
    <Group>
      {paths.map((path, i) => (
        <Path
          key={i}
          path={path}
          color={color}
          style="stroke"
          strokeWidth={2}
        />
      ))}
    </Group>
  );
}

function renderPulse(frame: CanvasFrame): ReactNode {
  const {
    w,
    h,
    cx,
    cy,
    beatPhase,
    baseColor,
    signalColor,
    beatsPerMeasure,
    accent,
  } = frame;
  const beats = Math.max(1, beatsPerMeasure);
  const maxR = Math.hypot(w, h) / 2;
  return (
    <Group>
      {Array.from({ length: beats }, (_, i) => {
        const localPhase = (beatPhase + i / beats) % 1;
        const r = localPhase * maxR;
        const alpha = (1 - localPhase) * 0.8;
        const color = i === 0 && accent ? signalColor : baseColor;
        return (
          <Circle
            key={i}
            cx={cx}
            cy={cy}
            r={Math.max(0.5, r)}
            color={color}
            style="stroke"
            strokeWidth={4}
            opacity={alpha}
          />
        );
      })}
    </Group>
  );
}

function renderEqualizer(frame: CanvasFrame): ReactNode {
  const { w, h, continuousBeat, accentPulse, isAccentBeat, signalColor, baseColor } =
    frame;
  const numBars = 32;
  const barWidth = w / numBars - 2;
  const tick = Math.floor(continuousBeat * 8);
  return (
    <Group>
      {Array.from({ length: numBars }, (_, i) => {
        const baseHeight = Math.abs(Math.sin(i * 0.2 + continuousBeat * 2)) * 50;
        const beatHeight = accentPulse * (isAccentBeat ? 150 : 100);
        // Deterministic stand-in for Math.random() flicker in web equalizer.
        const barH = baseHeight + beatHeight * hash01(i * 13.7 + tick);
        const x = i * (barWidth + 2);
        const color =
          isAccentBeat && accentPulse > 0.3 ? signalColor : baseColor;
        return (
          <Rect
            key={i}
            x={x}
            y={h - barH}
            width={Math.max(1, barWidth)}
            height={Math.max(1, barH)}
            color={color}
          />
        );
      })}
    </Group>
  );
}

function renderCardio(frame: CanvasFrame): ReactNode {
  const { w, cy, continuousBeat, beatPhase, isAccentBeat, signalColor, baseColor } =
    frame;
  const path = Skia.Path.Make();
  for (let x = 0; x < w; x++) {
    let y = cy;
    const localPhase = ((continuousBeat - x / 100) % 1 + 1) % 1;
    if (localPhase < 0.02) y = cy - 80 * (isAccentBeat ? 1.5 : 1);
    else if (localPhase < 0.04) y = cy + 80 * (isAccentBeat ? 1.5 : 1);
    else if (localPhase < 0.06) y = cy - 40 * (isAccentBeat ? 1.5 : 1);
    if (x === 0) path.moveTo(x, y);
    else path.lineTo(x, y);
  }
  const color = isAccentBeat && beatPhase < 0.1 ? signalColor : baseColor;
  return (
    <Path path={path} color={color} style="stroke" strokeWidth={4} />
  );
}

function renderWaves(frame: CanvasFrame): ReactNode {
  const { w, h, cy, continuousBeat, accentPulse, isAccentBeat, signalColor, baseColor } =
    frame;
  return (
    <Group>
      {[0, 1, 2].map((layer) => {
        const path = Skia.Path.Make();
        path.moveTo(0, h);
        for (let x = 0; x <= w; x += 5) {
          const amp = 20 + layer * 10 + accentPulse * (isAccentBeat ? 60 : 30);
          const y =
            cy +
            50 +
            layer * 20 +
            Math.sin(x * (0.02 - layer * 0.005) + continuousBeat * (2 + layer)) *
              amp;
          path.lineTo(x, y);
        }
        path.lineTo(w, h);
        path.close();
        return (
          <Group key={layer}>
            <Path
              path={path}
              color={
                isAccentBeat
                  ? hexWithAlpha(signalColor, "40")
                  : hexWithAlpha(baseColor, "30")
              }
              style="fill"
            />
            <Path
              path={path}
              color={isAccentBeat ? signalColor : hexWithAlpha(baseColor, "aa")}
              style="stroke"
              strokeWidth={2}
            />
          </Group>
        );
      })}
    </Group>
  );
}

function renderMarch(frame: CanvasFrame): ReactNode {
  const { cx, cy, continuousBeat, isAccentBeat, signalColor, baseColor } = frame;
  const x = cx;
  const phase = continuousBeat * Math.PI * 2;
  const bounce = Math.abs(Math.sin(phase)) * 15;
  const y = cy - bounce;
  const legAngle = Math.sin(phase) * 0.8;
  const armAngle = -Math.sin(phase) * 0.6;
  const fill = isAccentBeat ? signalColor : baseColor;
  return (
    <Group>
      <Line
        p1={vec(x, y)}
        p2={vec(x + Math.sin(legAngle) * 30, y + 50)}
        color={baseColor}
        strokeWidth={6}
        style="stroke"
      />
      <Line
        p1={vec(x, y)}
        p2={vec(x - Math.sin(legAngle) * 30, y + 50)}
        color={baseColor}
        strokeWidth={6}
        style="stroke"
      />
      <Rect x={x - 15} y={y - 40} width={30} height={40} color={fill} />
      <Circle cx={x} cy={y - 50} r={15} color={fill} />
      <Line
        p1={vec(x, y - 30)}
        p2={vec(x + Math.sin(armAngle) * 35, y - 10)}
        color={baseColor}
        strokeWidth={6}
        style="stroke"
      />
      <Line
        p1={vec(x, y - 30)}
        p2={vec(x - Math.sin(armAngle) * 35, y - 10)}
        color={baseColor}
        strokeWidth={6}
        style="stroke"
      />
    </Group>
  );
}

function renderCymatics(frame: CanvasFrame): ReactNode {
  const { w, h, cx, cy, continuousBeat, accentPulse, isAccentBeat, signalColor, baseColor } =
    frame;
  const gridSize = 15;
  const maxAmp = 5 + accentPulse * 15;
  const cells: ReactNode[] = [];
  let key = 0;
  for (let gx = 0; gx < w; gx += gridSize) {
    for (let gy = 0; gy < h; gy += gridSize) {
      const dist = Math.hypot(gx - cx, gy - cy);
      const wave = Math.sin(dist * 0.1 - continuousBeat * Math.PI * 2);
      const offset = wave * maxAmp;
      const size = 3 + Math.abs(offset * 0.2);
      const color =
        isAccentBeat && Math.abs(wave) > 0.8 ? signalColor : baseColor;
      cells.push(
        <Rect
          key={key++}
          x={gx + offset}
          y={gy + offset}
          width={size}
          height={size}
          color={color}
          opacity={0.6 + Math.abs(wave) * 0.4}
        />,
      );
    }
  }
  return <Group>{cells}</Group>;
}

function renderBounce(frame: CanvasFrame): ReactNode {
  const { w, cx, cy, beatPhase, isAccentBeat, signalColor, baseColor } = frame;
  const groundY = cy + 80;
  const apexY = cy - 100;
  const ballY = groundY - Math.sin(beatPhase * Math.PI) * (groundY - apexY);
  const squash = beatPhase < 0.05 || beatPhase > 0.95 ? 0.6 : 1;
  const stretch = 1 + (1 - squash) * 0.5;
  const groundLineY = groundY + 30;
  const heightRatio = (groundY - ballY) / (groundY - apexY);
  const shadowScale = 1 - heightRatio * 0.55;
  const color = isAccentBeat ? signalColor : baseColor;
  const sw = 34 * shadowScale;
  const sh = 8 * shadowScale;
  return (
    <Group>
      <Oval
        x={cx - sw}
        y={groundLineY - sh}
        width={sw * 2}
        height={sh * 2}
        color={color}
        opacity={Math.max(0, 0.35 - heightRatio * 0.28)}
      />
      <Group
        transform={[
          { translateX: cx },
          { translateY: ballY },
          { scaleX: stretch },
          { scaleY: squash },
        ]}
      >
        <Circle cx={0} cy={0} r={30} color={color} />
      </Group>
      <Line
        p1={vec(0, groundLineY)}
        p2={vec(w, groundLineY)}
        color={hexWithAlpha(baseColor, "50")}
        strokeWidth={2}
      />
    </Group>
  );
}

export function renderMathEffect(style: MathStyle, frame: CanvasFrame): ReactNode {
  switch (style) {
    case "Sine":
      return renderSine(frame);
    case "Pulse":
      return renderPulse(frame);
    case "Equalizer":
      return renderEqualizer(frame);
    case "Cardio":
      return renderCardio(frame);
    case "Waves":
      return renderWaves(frame);
    case "March":
      return renderMarch(frame);
    case "Cymatics":
      return renderCymatics(frame);
    case "Bounce":
      return renderBounce(frame);
    default:
      return renderSine(frame);
  }
}
