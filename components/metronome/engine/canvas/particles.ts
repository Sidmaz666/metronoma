import type { CanvasFrame, Particle } from "./types";

export function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 30, size / 30);
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.bezierCurveTo(-10, -20, -20, -10, 0, 10);
  ctx.bezierCurveTo(20, -10, 10, -20, 0, -10);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function spawnIdle(frame: CanvasFrame, particles: Particle[]): void {
  if (frame.state.isPlaying || particles.length > 0) return;
  const { w, h, cx, cy, baseColor } = frame;
  if (frame.state.canvasStyle === "Burst") {
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * 2,
        vy: Math.sin(angle) * 2,
        r: 4,
        color: baseColor,
        life: 1,
        style: "burst",
      });
    }
  }
  if (frame.state.canvasStyle === "Bubbles") {
    for (let i = 0; i < 5; i++) {
      particles.push({
        x: Math.random() * w,
        y: h - Math.random() * h,
        vy: -Math.random() * 2 - 1,
        r: Math.random() * 10 + 5,
        color: baseColor,
        life: 1,
        style: "bubble",
      });
    }
  }
  if (frame.state.canvasStyle === "Ripple") {
    particles.push({ x: cx, y: cy, r: 0, color: baseColor, life: 1, style: "water" });
  }
  if (frame.state.canvasStyle === "Dust") {
    for (let i = 0; i < 15; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 1 + 0.5;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 2 + Math.random() * 3,
        color: baseColor,
        life: 1,
        style: "dust",
      });
    }
  }
  if (frame.state.canvasStyle === "Stars") {
    const starCount = Math.round((w * h) / 3000);
    for (let i = 0; i < starCount; i++) {
      const depth = 0.5 + Math.random() * 1.1;
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: (Math.random() * 1.2 + 0.6) * depth,
        twinkle: Math.random() * Math.PI * 2,
        depth,
        color: baseColor,
        life: 1,
        style: "twinkle",
      });
    }
  }
  if (frame.state.canvasStyle === "Rain") {
    for (let i = 0; i < 25; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: 0,
        vy: Math.random() * 4 + 3,
        color: baseColor,
        life: 1,
        style: "rain",
      });
    }
  }
  if (frame.state.canvasStyle === "Warp") {
    const maxR = Math.hypot(w, h) / 2;
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: 0,
        y: 0,
        angle: Math.random() * Math.PI * 2,
        r: Math.random() * maxR,
        speed: Math.random() * 2 + 0.5,
        color: baseColor,
        life: 1,
        style: "star_warp",
      });
    }
  }
}

export function spawnPlaying(
  frame: CanvasFrame,
  particles: Particle[],
  burst: { value: boolean },
): void {
  if (!frame.state.isPlaying) return;
  const { w, h, cx, cy, beatPhase, isAccentBeat, signalColor, baseColor } = frame;
  if (frame.state.canvasStyle === "Rain" && Math.random() < 0.5) {
    particles.push({
      x: Math.random() * w,
      y: -10,
      vx: 0,
      vy: Math.random() * 4 + 3,
      color: baseColor,
      life: 1,
      style: "rain",
    });
  }
  if (frame.state.canvasStyle === "Bubbles" && Math.random() < 0.1) {
    particles.push({
      x: Math.random() * w,
      y: h,
      vy: -Math.random() * 2 - 1,
      r: Math.random() * 10 + 5,
      color: baseColor,
      life: 1,
      style: "bubble",
    });
  }
  if (frame.state.canvasStyle === "Burst" && beatPhase < 0.05 && !burst.value) {
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * 4,
        vy: Math.sin(angle) * 4,
        r: 4,
        color: isAccentBeat ? signalColor : baseColor,
        life: 1,
        style: "burst",
      });
    }
    burst.value = true;
  }
  if (frame.state.canvasStyle === "Burst" && beatPhase > 0.1) burst.value = false;
  if (frame.state.canvasStyle === "Hearts") {
    if (beatPhase < 0.05 && !burst.value) {
      particles.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy,
        vx: (Math.random() - 0.5) * 2,
        vy: -Math.random() * 2 - 1,
        size: 10,
        color: signalColor,
        life: 1,
        style: "small_heart",
      });
      burst.value = true;
    }
    if (beatPhase > 0.1) burst.value = false;
  }
  if (frame.state.canvasStyle === "Stars") {
    if (!particles.some((p) => p.style === "twinkle")) {
      const starCount = Math.round((w * h) / 3000);
      for (let i = 0; i < starCount; i++) {
        const depth = 0.5 + Math.random() * 1.1;
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: (Math.random() * 1.2 + 0.6) * depth,
          twinkle: Math.random() * Math.PI * 2,
          depth,
          color: baseColor,
          life: 1,
          style: "twinkle",
        });
      }
    }
  }
  if (frame.state.canvasStyle === "Stars" && beatPhase < 0.06 && !burst.value) {
    const beatDuration = 60.0 / frame.state.bpm;
    const streakCount = isAccentBeat ? 2 : 1;
    for (let s = 0; s < streakCount; s++) {
      const edge = Math.floor(Math.random() * 4);
      let startX: number;
      let startY: number;
      if (edge === 0) {
        startX = 0;
        startY = 0;
      } else if (edge === 1) {
        startX = w;
        startY = 0;
      } else if (edge === 2) {
        startX = Math.random() * w;
        startY = 0;
      } else {
        startX = Math.random() * w;
        startY = h;
      }
      const targetX = startX + (Math.random() - 0.5) * w;
      const targetY = h * (0.2 + Math.random() * 0.6);
      const dx = targetX - startX;
      const dy = targetY - startY;
      const dist = Math.hypot(dx, dy);
      const speed = dist / Math.max(beatDuration, 0.25);
      particles.push({
        x: startX,
        y: startY,
        vx: (dx / dist) * speed,
        vy: (dy / dist) * speed,
        len: 60,
        color: isAccentBeat ? signalColor : baseColor,
        life: 1,
        style: "shooting_star",
      });
    }
    burst.value = true;
  }
  if (frame.state.canvasStyle === "Stars" && beatPhase > 0.12) burst.value = false;
  if (frame.state.canvasStyle === "Ripple" && beatPhase < 0.05 && !burst.value) {
    particles.push({
      x: cx,
      y: cy,
      r: 0,
      color: isAccentBeat ? signalColor : baseColor,
      life: 1,
      style: "water",
    });
    burst.value = true;
  }
  if (frame.state.canvasStyle === "Ripple" && beatPhase > 0.1) burst.value = false;
  if (frame.state.canvasStyle === "Warp" && particles.length < 150) {
    particles.push({
      x: 0,
      y: 0,
      angle: Math.random() * Math.PI * 2,
      r: 0,
      speed: Math.random() * 2 + 0.5,
      color: baseColor,
      life: 1,
      style: "star_warp",
    });
  }
  if (frame.state.canvasStyle === "Dust" && beatPhase < 0.05 && !burst.value) {
    for (let i = 0; i < 15; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 2 + Math.random() * 3,
        color: signalColor,
        life: 1,
        style: "dust",
      });
    }
    burst.value = true;
  }
  if (frame.state.canvasStyle === "Dust" && beatPhase > 0.1) burst.value = false;
}

export function renderHeartFrame(ctx: CanvasRenderingContext2D, frame: CanvasFrame): void {
  const { cx, cy, accentPulse, isAccentBeat, signalColor, baseColor } = frame;
  const heartScale = 1 + accentPulse * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(heartScale, heartScale);
  drawHeart(ctx, 0, 0, 40, isAccentBeat ? signalColor : baseColor);
  ctx.restore();
}

export function renderSpiral(ctx: CanvasRenderingContext2D, frame: CanvasFrame): void {
  const { cx, cy, w, h, continuousBeat, isAccentBeat, signalColor, baseColor } = frame;
  ctx.strokeStyle = isAccentBeat ? signalColor : baseColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  const rotations = 5;
  const points = 100;
  for (let i = 0; i <= points; i++) {
    const t = i / points;
    const angle = t * Math.PI * 2 * rotations + continuousBeat;
    const r = t * (Math.min(w, h) / 2 - 20);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

export function renderOrbit(ctx: CanvasRenderingContext2D, frame: CanvasFrame): void {
  const { cx, cy, continuousBeat, beatNum, metalDark, signalColor, baseColor } = frame;
  ctx.strokeStyle = metalDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 50, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < frame.state.beatsPerMeasure; i++) {
    const angle = (continuousBeat / frame.state.beatsPerMeasure + i / frame.state.beatsPerMeasure) * Math.PI * 2;
    const x = cx + Math.cos(angle) * 50;
    const y = cy + Math.sin(angle) * 50;
    ctx.fillStyle = i === beatNum ? signalColor : baseColor;
    ctx.beginPath();
    ctx.arc(x, y, i === beatNum ? 12 : 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawParticles(
  ctx: CanvasRenderingContext2D,
  frame: CanvasFrame,
  particles: Particle[],
): void {
  const { w, h, cx, cy, accentPulse, isAccentBeat, signalColor, beatPhase } = frame;
  let i = 0;
  while (i < particles.length) {
    const p = particles[i];
    if (p.style === "star_warp" || p.style === "twinkle") {
      i++;
      continue;
    }
    if (p.style === "shooting_star") {
      if (p.life > 0 && p.x > -50 && p.x < w + 50 && p.y > -50 && p.y < h + 50) i++;
      else particles.splice(i, 1);
      continue;
    }
    if (p.life > 0) i++;
    else particles.splice(i, 1);
  }
  particles.forEach((p) => {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;
    if (p.style === "water") {
      p.r = (p.r ?? 0) + 2;
      p.life -= 0.02;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.style === "rain") {
      p.y += (p.vy ?? 0);
      p.life -= 0.01;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x, p.y - 10);
      ctx.stroke();
    } else if (p.style === "bubble") {
      p.y += (p.vy ?? 0);
      p.x += Math.sin(p.y * 0.05) * 0.5;
      p.life -= 0.005;
      ctx.globalAlpha = p.life * 0.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r ?? 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.style === "star_warp") {
      p.r = (p.r ?? 0) + (p.speed ?? 0) * (1 + accentPulse * 2);
      const x1 = cx + Math.cos(p.angle ?? 0) * (p.r ?? 0);
      const y1 = cy + Math.sin(p.angle ?? 0) * (p.r ?? 0);
      const x2 = cx + Math.cos(p.angle ?? 0) * ((p.r ?? 0) - (p.speed ?? 0) * 4);
      const y2 = cy + Math.sin(p.angle ?? 0) * ((p.r ?? 0) - (p.speed ?? 0) * 4);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      if ((p.r ?? 0) > Math.hypot(w, h) / 2) {
        p.r = 0;
        p.angle = Math.random() * Math.PI * 2;
        p.speed = Math.random() * 2 + 0.5;
      }
    } else if (p.style === "burst") {
      p.x += (p.vx ?? 0);
      p.y += (p.vy ?? 0);
      p.life -= 0.03;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r ?? 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.style === "small_heart") {
      p.x += (p.vx ?? 0);
      p.y += (p.vy ?? 0);
      p.life -= 0.01;
      drawHeart(ctx, p.x, p.y, p.size ?? 10, p.color);
    } else if (p.style === "twinkle") {
      p.twinkle = (p.twinkle ?? 0) + 0.08;
      const depth = p.depth ?? 1;
      const shimmer = 0.6 + 0.4 * Math.sin(p.twinkle);
      const beatPulse = accentPulse * (isAccentBeat ? 1 : 0.5);
      const r = (p.r ?? 1) * depth * (0.8 + beatPulse * 1.2);
      ctx.globalAlpha = Math.min(1, 0.35 + shimmer * 0.4 + beatPulse * 0.6);
      ctx.fillStyle = isAccentBeat && beatPulse > 0.5 ? signalColor : p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.style === "shooting_star") {
      p.x += (p.vx ?? 0);
      p.y += (p.vy ?? 0);
      const tailX = p.x - (p.vx ?? 0) * 4;
      const tailY = p.y - (p.vy ?? 0) * 4;
      const head = 1 - beatPhase;
      ctx.globalAlpha = p.life * 0.5;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 12;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5 + head, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      if (p.x < -80 || p.x > w + 80 || p.y < -80 || p.y > h + 80) p.life = 0;
    } else if (p.style === "dust") {
      p.x += (p.vx ?? 0);
      p.y += (p.vy ?? 0);
      p.life -= 0.05;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r ?? 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  });
  ctx.globalAlpha = 1;
}
