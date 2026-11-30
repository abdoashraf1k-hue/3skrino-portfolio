"use client";

/**
 * Hover-preview gating shared by the project and reel cards. A pointer resting
 * over a grid while the page scrolls "enters" every card that slides under it;
 * starting a clip for each one meant several video downloads and decoders
 * spinning up mid-scroll. A preview now starts only once the pointer has
 * rested on a card (DWELL ms) and the page has stopped moving.
 */
export const DWELL = 120;
const SCROLL_QUIET = 150;

let lastScroll = 0;
let listening = false;

function onScroll() {
  lastScroll = performance.now();
}

/** Starts tracking scroll activity (one passive listener for the whole page). */
function track() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("scroll", onScroll, { passive: true });
}

/**
 * Calls `start` once the pointer has stayed DWELL ms and the page isn't
 * scrolling (re-checking until it settles). Returns a cancel function for
 * pointerleave.
 */
export function afterHoverIntent(start: () => void): () => void {
  track();
  let id = 0;
  const check = () => {
    const quiet = performance.now() - lastScroll;
    if (quiet < SCROLL_QUIET) {
      id = window.setTimeout(check, SCROLL_QUIET - quiet);
      return;
    }
    start();
  };
  id = window.setTimeout(check, DWELL);
  return () => window.clearTimeout(id);
}
