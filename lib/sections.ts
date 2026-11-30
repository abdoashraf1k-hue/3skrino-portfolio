"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { createBoxCache } from "@/lib/page-boxes";
import { cachedScrollY, cachedViewportHeight } from "@/lib/scroll-y";

/**
 * Page sections that opt in with `data-section="Label"` — read by the
 * progress rail and the scroll-to-top button. Re-scanned on navigation and
 * whenever the DOM under <main> changes (e.g. the admin preview reorders
 * the home sections).
 *
 * One shared measurement per frame while scrolling. React only re-renders
 * when something discrete changes (the section list, the active section,
 * past-halfway); the continuous values (`within`, `page`) go to
 * `useSectionFrame` callbacks, which write them straight to the DOM.
 */
export type SectionMark = { id: string; label: string; el: HTMLElement };

export type SectionState = {
  sections: SectionMark[];
  /** Index of the section under the reading line, -1 above the first. */
  active: number;
  /** Past 50% of the page. */
  pastHalf: boolean;
};

export type SectionFrame = {
  active: number;
  /** 0..1 through the active section. */
  within: number;
  /** 0..1 through the whole page. */
  page: number;
};

const EMPTY: SectionState = { sections: [], active: -1, pastHalf: false };
let state: SectionState = EMPTY;
let frame: SectionFrame = { active: -1, within: 0, page: 0 };
const stateListeners = new Set<() => void>();
const frameListeners = new Set<(f: SectionFrame) => void>();

let sections: SectionMark[] = [];
// Section extents in page coordinates, re-measured only when the layout changes.
const boxes = createBoxCache(() => sections.map((s) => s.el));
let raf = 0;
let mo: MutationObserver | null = null;

function scan(): SectionMark[] {
  return [...document.querySelectorAll<HTMLElement>("main [data-section]")].map((el, i) => ({
    id: el.id || `section-${i}`,
    label: el.dataset.section || el.id,
    el,
  }));
}

function measure() {
  raf = 0;
  const vh = cachedViewportHeight();
  const line = vh * 0.4;
  let active = -1;
  let within = 0;
  boxes.get().forEach((box, i) => {
    const r = boxes.view(box);
    if (r.top <= line) {
      active = i;
      within = Math.min(1, Math.max(0, (line - r.top) / Math.max(1, r.bottom - r.top)));
    }
  });
  const max = boxes.docHeight() - vh;
  const page = max > 0 ? Math.min(1, cachedScrollY() / max) : 0;
  frame = { active, within, page };
  for (const l of frameListeners) l(frame);
  const pastHalf = page > 0.5;
  if (state.sections !== sections || state.active !== active || state.pastHalf !== pastHalf) {
    state = { sections, active, pastHalf };
    for (const l of stateListeners) l();
  }
}

function schedule() {
  if (!raf) raf = requestAnimationFrame(measure);
}

/** Re-scan the sections (navigation), keeping the same list object if nothing changed. */
function rescan() {
  const next = scan();
  if (next.length !== sections.length || next.some((s, i) => s.el !== sections[i]?.el)) sections = next;
  boxes.invalidate();
  schedule();
}

function start() {
  rescan();
  const main = document.querySelector("main");
  mo = new MutationObserver(rescan);
  if (main) mo.observe(main, { childList: true, subtree: true });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
}

function stop() {
  boxes.dispose();
  mo?.disconnect();
  mo = null;
  window.removeEventListener("scroll", schedule);
  window.removeEventListener("resize", schedule);
  cancelAnimationFrame(raf);
  raf = 0;
}

function subscribe(cb: () => void) {
  stateListeners.add(cb);
  if (stateListeners.size === 1) start();
  return () => {
    stateListeners.delete(cb);
    if (!stateListeners.size) stop();
  };
}

export function useSectionProgress(): SectionState {
  const pathname = usePathname();
  // A new page: look for its sections (the observer also catches later DOM changes).
  useEffect(() => {
    if (stateListeners.size) rescan();
  }, [pathname]);
  return useSyncExternalStore(subscribe, () => state, () => EMPTY);
}

/** Calls `fn` with the continuous progress on every measured frame (and once right away). */
export function useSectionFrame(fn: (f: SectionFrame) => void): void {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    const l = (f: SectionFrame) => ref.current(f);
    frameListeners.add(l);
    l(frame);
    return () => {
      frameListeners.delete(l);
    };
  }, []);
}

/** The last measured progress (for applying it to an element as it mounts). */
export function currentSectionFrame(): SectionFrame {
  return frame;
}
