"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Infinite CSS loops keep running off screen. The featured cards' rotating border
 * animates a registered custom property and the category cards' gradient drifts
 * its background-position: both cost main-thread work on every frame, for every
 * card on the page, visible or not. This marks each looping element
 * `data-offscreen` while it is out of view, and the CSS (globals.css) pauses it
 * there. It resumes where it left off, so on screen nothing changes.
 */
const LOOPS = ".card-featured, .marquee, .anim-gradient";

export default function OffscreenPause() {
  const pathname = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) delete el.dataset.offscreen;
          else el.dataset.offscreen = "";
        }
      },
      // A little ahead of the viewport so a loop is already moving when it scrolls in.
      { rootMargin: "200px 0px" },
    );
    const seen = new WeakSet<Element>();
    const scan = () => {
      for (const el of document.querySelectorAll(LOOPS)) {
        if (seen.has(el)) continue;
        seen.add(el);
        io.observe(el);
      }
    };
    scan();
    // Cards arrive later on some pages (filters, the admin preview's reorders).
    let queued = 0;
    const mo = new MutationObserver(() => {
      if (!queued) queued = requestAnimationFrame(() => ((queued = 0), scan()));
    });
    const main = document.querySelector("main");
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(queued);
    };
  }, [pathname]);

  return null;
}
