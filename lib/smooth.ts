"use client";

/**
 * Eases a handful of numbers toward targets that change every scrolled frame,
 * the way a short CSS transition used to. Restarting a CSS transition on every
 * frame (the section rail fills, the back-to-top ring) meant a new animation
 * plus a burst of transition events per element per frame. This runs one rAF
 * while values are moving, writes through `apply`, and stops once they settle.
 *
 * `tau` is the time constant in ms: 60 tracks a 200ms ease transition closely
 * (about 90% of the way after ~140ms).
 */
export function createSmoother(apply: (values: readonly number[]) => void, tau = 60) {
  let shown: number[] = [];
  let target: number[] = [];
  let raf = 0;
  let last = 0;

  const step = (t: number) => {
    const dt = last ? Math.min(100, t - last) : 16.7;
    last = t;
    const k = 1 - Math.exp(-dt / tau);
    let moving = false;
    shown = target.map((to, i) => {
      const from = shown[i] ?? to;
      const next = from + (to - from) * k;
      if (Math.abs(to - next) > 0.0005) {
        moving = true;
        return next;
      }
      return to;
    });
    apply(shown);
    raf = moving ? requestAnimationFrame(step) : 0;
    if (!raf) last = 0;
  };

  return {
    /** New targets; easing starts (or continues) on the next frame. */
    set(values: readonly number[]) {
      target = values.slice();
      if (!raf) raf = requestAnimationFrame(step);
    },
    /** Jump straight to the targets (first paint, or reduced motion). */
    snap(values: readonly number[]) {
      target = values.slice();
      shown = values.slice();
      apply(shown);
    },
    /** What's on screen now. */
    current: () => shown,
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    },
  };
}
