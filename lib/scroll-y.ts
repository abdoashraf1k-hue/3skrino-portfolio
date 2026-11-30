"use client";

/**
 * `window.scrollY` for code that runs on every scrolled frame (nav state,
 * timecode, scroll velocity). Reading `window.scrollY` makes the browser bring
 * style and layout up to date first, and with several readers interleaved
 * with DOM writes in one frame that meant three or four synchronous layouts
 * per frame. This reads it at most once per scroll event: the first caller
 * after a scroll pays for the layout, the rest reuse the value.
 *
 * `cachedViewportHeight()` does the same for `window.innerHeight`.
 *
 * The scroll value is never more than one frame old. Smooth-scrolling (Lenis) moves
 * the page inside a rAF, and its scroll event follows on the next frame.
 */
let y = 0;
let stale = true;
let vh = 0;
let vhStale = true;
let listening = false;

const markStale = () => {
  stale = true;
};
const markResized = () => {
  stale = true;
  vhStale = true;
};

function listen() {
  if (listening) return;
  listening = true;
  // Capture phase on window: runs before any other scroll listener sees the event.
  window.addEventListener("scroll", markStale, { passive: true, capture: true });
  window.addEventListener("resize", markResized, { passive: true, capture: true });
}

export function cachedScrollY(): number {
  if (typeof window === "undefined") return 0;
  listen();
  if (stale) {
    y = window.scrollY;
    stale = false;
  }
  return y;
}

/** `window.innerHeight`, which also forces a layout when read, re-read only after a resize. */
export function cachedViewportHeight(): number {
  if (typeof window === "undefined") return 0;
  listen();
  if (vhStale) {
    vh = window.innerHeight;
    vhStale = false;
  }
  return vh;
}
