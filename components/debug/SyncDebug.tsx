"use client";

import { useEffect, useRef, useState } from "react";
import type { MetronomeEngine } from "@/components/metronome/engine";

interface Props {
  engine: MetronomeEngine;
}

/**
 * Hidden diagnostic overlay for A/V sync tuning. Only renders when the page is
 * opened with `?dbg=1` (e.g. http://localhost:3000/?dbg=1) so normal use is
 * completely unaffected. Shows the audible-clock pipeline live: how far the
 * audio clock (`cur`) is ahead of the speaker position (`ctx`), the measured
 * latency, the virtual audible clock the visuals use, and the phase error.
 */
export default function SyncDebug({ engine }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [enabled] = useState(
    () =>
      typeof window !== "undefined" && /[?&]dbg=1/.test(window.location.search)
  );

  useEffect(() => {
    if (!enabled || !hostRef.current) return;
    let raf = 0;
    const tick = () => {
      if (hostRef.current) {
        const c = engine.debugClock();
        hostRef.current.textContent =
          `bpm=${c.bpm}` +
          `|cur=${c.currentTime.toFixed(3)}` +
          `|ctx=${c.contextTime.toFixed(3)}` +
          `|lat=${c.latency.toFixed(3)}` +
          `|aud=${c.audible.toFixed(3)}` +
          `|start=${c.startTime.toFixed(3)}` +
          `|els=${c.elapsed}ms` +
          `|err=${c.phaseErrMs}ms` +
          (c.isPlaying ? " PLAY" : "");
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [engine, enabled]);

  if (!enabled) return null;
  return <div ref={hostRef} className="sync-debug" />;
}