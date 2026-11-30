"use client";

import { cachedScrollY } from "@/lib/scroll-y";

/**
 * Vertical extents of a set of elements in page coordinates, measured only
 * when the layout changes (the page resizes, the DOM changes, or
 * `invalidate()`), not on every scrolled frame. Scroll-driven code turns them into
 * viewport positions with `top - cachedScrollY()`: plain arithmetic instead of
 * a getBoundingClientRect per element per frame.
 */
export type PageBox<T extends HTMLElement = HTMLElement> = { el: T; top: number; bottom: number };

export function createBoxCache<T extends HTMLElement>(query: () => T[]) {
  let boxes: PageBox<T>[] = [];
  let docHeight = 0;
  let dirty = true;
  let ro: ResizeObserver | null = null;
  let mo: MutationObserver | null = null;
  const invalidate = () => {
    dirty = true;
  };

  return {
    /** Current boxes (re-measured first if anything changed since the last call). */
    get(): PageBox<T>[] {
      if (!ro && typeof ResizeObserver !== "undefined") {
        // The page's height changes whenever anything above the fold of any section does
        // (images, fonts, content-visibility, reordering): that is the signal to re-measure.
        ro = new ResizeObserver(invalidate);
        ro.observe(document.documentElement);
        // …and elements added, removed or reordered (route changes, the admin preview's section order).
        mo = new MutationObserver(invalidate);
        // <main> only: the fixed chrome outside it (timecode, cursor, toasts) changes all the time.
        mo.observe(document.querySelector("main") ?? document.body, { childList: true, subtree: true });
        window.addEventListener("resize", invalidate);
      }
      if (dirty) {
        dirty = false;
        const y = window.scrollY;
        docHeight = document.documentElement.scrollHeight;
        boxes = query().map((el) => {
          const r = el.getBoundingClientRect();
          return { el, top: r.top + y, bottom: r.bottom + y };
        });
      }
      return boxes;
    },
    invalidate,
    /** document.documentElement.scrollHeight as of the last measurement (call get() first). */
    docHeight: () => docHeight,
    /** Viewport-relative top/bottom of a box right now. */
    view(b: PageBox<T>): { top: number; bottom: number } {
      const y = cachedScrollY();
      return { top: b.top - y, bottom: b.bottom - y };
    },
    dispose() {
      ro?.disconnect();
      ro = null;
      mo?.disconnect();
      mo = null;
      window.removeEventListener("resize", invalidate);
      dirty = true;
    },
  };
}
