"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { OPEN_PALETTE } from "@/lib/palette-events";

// The palette brings fuse.js and the whole project list: kept out of the first load of every page.
const CommandPalette = dynamic(() => import("@/components/ui/CommandPalette"), { ssr: false });

/**
 * Stands in for the command palette until it's needed: it answers Ctrl/⌘+K and
 * the nav's search button by loading the palette and opening it, and loads it
 * anyway once the browser is idle so a later open is instant. It keeps
 * listening until the palette has mounted (a press while the code is still
 * downloading opens it on arrival); from then on the palette handles both.
 */
export default function PaletteLauncher() {
  const [load, setLoad] = useState<"no" | "idle" | "open">("no");
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (ready) return;
    const open = () => setLoad("open");
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
      if (document.querySelector("[data-admin-root]")) return;
      e.preventDefault();
      open();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE, open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE, open);
    };
  }, [ready]);

  useEffect(() => {
    if (load !== "no") return;
    const idle = window.requestIdleCallback?.(() => setLoad((l) => (l === "no" ? "idle" : l)), { timeout: 8000 });
    const timer = idle === undefined ? window.setTimeout(() => setLoad((l) => (l === "no" ? "idle" : l)), 4000) : 0;
    return () => {
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, [load]);

  return load === "no" ? null : <CommandPalette openOnMount={load === "open"} onReady={onReady} />;
}
