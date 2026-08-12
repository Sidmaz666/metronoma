"use client";

import { ChevronDown } from "lucide-react";
import type { MetronomeEngine } from "@/components/metronome/engine";
import type { MetronomeState } from "@/components/metronome/engine";
import { MAIN_SIGNATURES } from "@/components/metronome/engine";

interface Props {
  ui: MetronomeState;
  engine: MetronomeEngine;
  popoverOpen: boolean;
  setPopoverOpen: (open: boolean) => void;
}

export default function TimeSignaturePicker({ ui, engine, popoverOpen, setPopoverOpen }: Props) {
  const mainSigTexts = MAIN_SIGNATURES.map((s) => s.text);
  const popoverSigActive = ui.moreActive || !mainSigTexts.includes(ui.timeSigText);

  const selectSignature = (beats: number, text: string, moreActive: boolean) => {
    engine.vibrate(10);
    engine.setTimeSignature(beats, text, moreActive);
  };

  return (
    <div className="btn-grid" id="btnGrid">
      {MAIN_SIGNATURES.map((sig) => (
        <button
          key={sig.text}
          className={`ctrl-btn ts-btn${!popoverSigActive && ui.timeSigText === sig.text ? " active" : ""}`}
          data-beats={sig.beats}
          data-text={sig.text}
          onClick={() => selectSignature(sig.beats, sig.text, false)}
        >
          {sig.text}
        </button>
      ))}

      <button
        className={`ctrl-btn more-btn${popoverSigActive ? " active" : ""}`}
        id="moreBtn"
        onClick={(e) => {
          e.stopPropagation();
          engine.vibrate(10);
          setPopoverOpen(!popoverOpen);
        }}
      >
        <span id="moreBtnText">{popoverSigActive ? ui.timeSigText : "More"}</span>
        <ChevronDown size={12} style={{ marginLeft: 4 }} aria-hidden />
      </button>

      <button
        className="ctrl-btn tap-btn"
        id="tapBtn"
        onClick={() => engine.handleTap()}
      >
        Tap
      </button>
    </div>
  );
}
