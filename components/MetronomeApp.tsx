"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { MetronomeEngine, MORE_SIGNATURES } from "@/components/metronome/engine";
import MainView from "@/components/view/MainView";
import SettingsView from "@/components/view/SettingsView";
import SyncDebug from "@/components/debug/SyncDebug";

export default function MetronomeApp() {
  const [engine] = useState(() => new MetronomeEngine());

  const ui = useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot);
  const [navOpen, setNavOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);

  // Attach engine to the rendered DOM (canvas + stage), wire window resize.
  useEffect(() => {
    engine.attach();
    return () => engine.detach();
  }, [engine]);

  // Themes are applied by swapping CSS variables on body[data-theme="..."];
  // React state alone won't retheme the page, so mirror the choice onto <body>.
  // An active "random" selection resolves to a stable concrete theme first.
  useEffect(() => {
    document.body.dataset.theme = ui.activeTheme ?? "walnut";
    return () => {
      delete document.body.dataset.theme;
    };
  }, [ui.activeTheme]);

  // Popover is fixed-positioned from body root (anchored to the More button),
  // exactly like the reference's updatePopoverPosition().
  useEffect(() => {
    if (!popoverOpen) return;
    const moreBtn = document.getElementById("moreBtn");
    const popover = document.getElementById("popover");
    if (!moreBtn || !popover) return;
    const position = () => {
      const rect = moreBtn.getBoundingClientRect();
      const popRect = popover.getBoundingClientRect();
      let left = rect.left + rect.width / 2 - popRect.width / 2;
      const bottom = window.innerHeight - rect.top + 8;
      if (left < 10) left = 10;
      if (left + popRect.width > window.innerWidth - 10) left = window.innerWidth - popRect.width - 10;
      popover.style.left = `${left}px`;
      popover.style.bottom = `${bottom}px`;
    };
    position();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [popoverOpen]);

  // Keyboard: Space = play/pause, Esc = close settings/popover.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (navOpen) setNavOpen(false);
        else engine.togglePlay();
      } else if (e.code === "Escape") {
        setNavOpen(false);
        setPopoverOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [engine, navOpen]);

  const openSettings = () => {
    engine.vibrate(10);
    setNavOpen(true);
    engine.resizeCanvas();
  };

  const closeSettings = () => {
    engine.vibrate(10);
    setNavOpen(false);
  };

  const selectMoreSignature = (beats: number, text: string) => {
    engine.vibrate(10);
    engine.setTimeSignature(beats, text, true);
    setPopoverOpen(false);
  };

  const shellClass = ["app-shell"];
  if (navOpen) shellClass.push("nav-open");
  if (ui.isPlaying) shellClass.push("playing");

  return (
    <>
      <div className={`ambient-bg mode-${ui.ambientMode}`} id="ambientBg" />
      <SyncDebug engine={engine} />
      <div
        className={`backdrop${popoverOpen ? " show" : ""}`}
        id="backdrop"
        onClick={() => setPopoverOpen(false)}
      />

      <div className={`popover${popoverOpen ? " show" : ""}`} id="popover">
        {MORE_SIGNATURES.map((sig) => (
          <button
            key={sig.text}
            className="pop-btn"
            data-beats={sig.beats}
            onClick={() => selectMoreSignature(sig.beats, sig.text)}
          >
            {sig.text}
          </button>
        ))}
      </div>

      <div className={shellClass.join(" ")} id="appShell">
        <MainView
          ui={ui}
          engine={engine}
          onOpenSettings={openSettings}
          popoverOpen={popoverOpen}
          setPopoverOpen={setPopoverOpen}
        />
        <SettingsView ui={ui} engine={engine} onCloseSettings={closeSettings} />
      </div>
    </>
  );
}