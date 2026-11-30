"use client";

import { useEffect, useRef } from "react";
import { scrollToTarget } from "@/lib/scroll";
import { currentSectionFrame, useSectionFrame, useSectionProgress, type SectionFrame } from "@/lib/sections";
import { createSmoother } from "@/lib/smooth";
import { cn, pad } from "@/lib/utils";

/** Fill of tick `i` (0..1): full once read, partial through the current section. */
function fillFor(i: number, f: SectionFrame): number {
  return i < f.active ? 1 : i === f.active ? f.within : 0;
}

/**
 * A thin vertical rail on the right edge: one tick per page section, the
 * current one filling as you read. Hovering (or focusing) the rail widens it
 * and reveals the section names; ticks jump to their section. Desktop only.
 */
export default function SectionRail() {
  const { sections, active } = useSectionProgress();
  // The fills follow scroll without re-rendering the rail: eased (as their 200ms transition did)
  // and written straight to the DOM.
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const smoother = useRef<ReturnType<typeof createSmoother> | null>(null);
  useEffect(() => {
    const s = createSmoother((values) => {
      values.forEach((v, i) => {
        const el = fills.current[i];
        if (el) el.style.transform = `scaleY(${v})`;
      });
    });
    smoother.current = s;
    return () => {
      s.stop();
      smoother.current = null;
    };
  }, []);
  useSectionFrame((f) => smoother.current?.set(sections.map((_, i) => fillFor(i, f))));
  if (sections.length < 3) return null;

  return (
    <nav
      aria-label="Page sections"
      className="group/rail fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 lg:block"
    >
      <ol className="flex flex-col items-end gap-1.5 rounded-full py-2 pl-3 pr-1 transition-[background-color] duration-500 group-hover/rail:bg-bg/70 group-focus-within/rail:bg-bg/70 group-hover/rail:backdrop-blur">
        {sections.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => scrollToTarget(s.el, -64)}
                aria-current={on ? "true" : undefined}
                aria-label={`${pad(i + 1)} ${s.label}`}
                className="flex items-center justify-end gap-3 py-1 outline-offset-2"
              >
                <span
                  className={cn(
                    "pointer-events-none max-w-0 overflow-hidden whitespace-nowrap font-mono text-[10px] uppercase tracking-widest opacity-0 transition-[max-width,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/rail:max-w-56 group-hover/rail:opacity-100 group-focus-within/rail:max-w-56 group-focus-within/rail:opacity-100",
                    on ? "text-accent" : "text-muted",
                  )}
                >
                  <span className="mr-2 text-fg/40">{pad(i + 1)}</span>
                  {s.label}
                </span>
                {/* The tick: a 2px track that fills through the current section. */}
                <span
                  aria-hidden
                  className={cn(
                    "relative block w-0.5 overflow-hidden rounded-full bg-fg/15 transition-[height,background-color] duration-500",
                    on ? "h-10" : "h-4 group-hover/rail:h-5",
                  )}
                >
                  {/* scaleY from the top = the same fill as a % height, without a layout per frame */}
                  <span
                    ref={(el) => {
                      fills.current[i] = el;
                      if (el) el.style.transform = `scaleY(${smoother.current?.current()[i] ?? fillFor(i, currentSectionFrame())})`;
                    }}
                    className="absolute inset-0 origin-top bg-accent"
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
