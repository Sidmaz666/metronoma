import type { MetronomeEngine } from "@/components/metronome/engine";
import type { MetronomeState } from "@/components/metronome/engine";

const THEME_SWATCHES = [
  { theme: "random", className: "s-random", label: "Random" },
  { theme: "walnut", className: "s-walnut", label: "Walnut" },
  { theme: "cyberpunk", className: "s-cyberpunk", label: "Cyber" },
  { theme: "bubblegum", className: "s-bubblegum", label: "Gum" },
  { theme: "blueprint", className: "s-blueprint", label: "Print" },
  { theme: "obsidian", className: "s-obsidian", label: "Obsidian" },
  { theme: "carbon", className: "s-carbon", label: "Carbon" },
  { theme: "aurora", className: "s-aurora", label: "Aurora" },
  { theme: "terracotta", className: "s-terracotta", label: "Clay" },
  { theme: "mint", className: "s-mint", label: "Mint" },
  { theme: "metal", className: "s-metal", label: "Metal" },
  { theme: "rust", className: "s-rust", label: "Rust" },
  { theme: "galaxy", className: "s-galaxy", label: "Galaxy" },
  { theme: "bunker", className: "s-bunker", label: "Bunker" },
  { theme: "synth", className: "s-synth", label: "Synth" },
  { theme: "retro", className: "s-retro", label: "Retro" },
];

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
}

export default function SwatchGrid({ ui, engine }: Props) {
  return (
    <div className="swatch-grid">
      {THEME_SWATCHES.map((s) => (
        <div
          key={s.theme}
          className={`swatch ${s.className}${ui.theme === s.theme ? " active" : ""}`}
          data-theme={s.theme}
          onClick={() => engine.selectTheme(s.theme)}
        >
          <span>{s.label}</span>
        </div>
      ))}
    </div>
  );
}