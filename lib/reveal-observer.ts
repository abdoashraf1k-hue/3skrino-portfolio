"use client";

/**
 * One IntersectionObserver for every scroll reveal on the page, in place of a
 * ScrollTrigger per element. ScrollTrigger re-checked all ~90 reveal triggers
 * synchronously on every scroll event (forcing a layout each time); the
 * observer costs nothing while scrolling and calls back once per element.
 *
 * Fires when the element's top crosses 88% of the viewport height (the old
 * `start: "top 88%"`), or as soon as it is anywhere above that line: the
 * observed area reaches far above the viewport, so an element that a jump
 * down the page skipped over (it never touched the viewport) still counts as
 * "entered" and nothing is left hidden.
 */
type Callback = () => void;

const callbacks = new Map<Element, Callback>();
let observer: IntersectionObserver | null = null;

function fire(el: Element) {
  const cb = callbacks.get(el);
  callbacks.delete(el);
  observer?.unobserve(el);
  cb?.();
}

function getObserver(): IntersectionObserver {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) fire(e.target);
      }
    },
    // Bottom edge at 88% of the viewport; top edge effectively unbounded.
    { rootMargin: "1000000px 0px -12% 0px", threshold: 0 },
  );
  return observer;
}

/** Calls `cb` once, when `el` scrolls in. Returns an unsubscribe. */
export function watchReveal(el: Element, cb: Callback): () => void {
  callbacks.set(el, cb);
  getObserver().observe(el);
  return () => {
    if (callbacks.get(el) === cb) {
      callbacks.delete(el);
      observer?.unobserve(el);
    }
  };
}
