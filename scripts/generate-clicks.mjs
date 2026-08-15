/**
 * Generate short PCM WAV click samples for each metronome preset (accent + regular).
 * Writes to mobile/assets/sounds/
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "assets", "sounds");
fs.mkdirSync(outDir, { recursive: true });

const SAMPLE_RATE = 44100;

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(outDir, filename), buffer);
}

function tone({ freq, dur = 0.05, type = "sine", gain = 0.7, decay = 0.04 }) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t / decay) * gain;
    let v = 0;
    const phase = 2 * Math.PI * freq * t;
    if (type === "sine") v = Math.sin(phase);
    else if (type === "triangle") {
      const p = (t * freq) % 1;
      v = 4 * Math.abs(p - 0.5) - 1;
    } else if (type === "square") v = Math.sin(phase) > 0 ? 1 : -1;
    out[i] = v * env;
  }
  return out;
}

function noise({ dur = 0.08, gain = 0.5, decay = 0.03 }) {
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    out[i] = (Math.random() * 2 - 1) * Math.exp(-t / decay) * gain;
  }
  return out;
}

function mix(...bufs) {
  const len = Math.max(...bufs.map((b) => b.length));
  const out = new Float32Array(len);
  for (const b of bufs) {
    for (let i = 0; i < b.length; i++) out[i] += b[i];
  }
  return out;
}

const presets = {
  analog: {
    accent: () => tone({ freq: 1500, type: "triangle", gain: 0.85, dur: 0.06 }),
    regular: () => tone({ freq: 1000, type: "triangle", gain: 0.55, dur: 0.05 }),
  },
  digital: {
    accent: () => tone({ freq: 1760, type: "square", gain: 0.55, dur: 0.04, decay: 0.02 }),
    regular: () => tone({ freq: 1318, type: "square", gain: 0.4, dur: 0.035, decay: 0.018 }),
  },
  wood: {
    accent: () => tone({ freq: 880, type: "sine", gain: 0.8, dur: 0.05, decay: 0.025 }),
    regular: () => tone({ freq: 660, type: "sine", gain: 0.55, dur: 0.045, decay: 0.022 }),
  },
  clave: {
    accent: () => tone({ freq: 2500, type: "triangle", gain: 0.7, dur: 0.04, decay: 0.02 }),
    regular: () => tone({ freq: 2000, type: "triangle", gain: 0.5, dur: 0.035, decay: 0.018 }),
  },
  drum: {
    accent: () =>
      mix(
        tone({ freq: 120, type: "sine", gain: 0.9, dur: 0.12, decay: 0.05 }),
        tone({ freq: 60, type: "sine", gain: 0.5, dur: 0.12, decay: 0.06 }),
      ),
    regular: () => noise({ dur: 0.07, gain: 0.45, decay: 0.025 }),
  },
  bell: {
    accent: () =>
      mix(
        tone({ freq: 880, type: "sine", gain: 0.55, dur: 0.45, decay: 0.18 }),
        tone({ freq: 1320, type: "sine", gain: 0.25, dur: 0.4, decay: 0.15 }),
      ),
    regular: () =>
      mix(
        tone({ freq: 660, type: "sine", gain: 0.4, dur: 0.35, decay: 0.15 }),
        tone({ freq: 990, type: "sine", gain: 0.18, dur: 0.3, decay: 0.12 }),
      ),
  },
  tabla: {
    accent: () =>
      mix(
        tone({ freq: 220, type: "sine", gain: 0.7, dur: 0.1, decay: 0.04 }),
        noise({ dur: 0.05, gain: 0.2, decay: 0.02 }),
      ),
    regular: () => noise({ dur: 0.06, gain: 0.35, decay: 0.02 }),
  },
};

for (const [name, parts] of Object.entries(presets)) {
  writeWav(`${name}-accent.wav`, parts.accent());
  writeWav(`${name}-regular.wav`, parts.regular());
  console.log("wrote", name);
}

console.log("Done →", outDir);
