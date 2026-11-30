"use client";

import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/scroll";

export default function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ duration: 1.2, lerp: 0.08, smoothWheel: true });
    lenisRef.current = lenis;
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);

    // Drive Lenis from GSAP's RAF loop so ScrollTrigger stays in sync.
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, []);

  // While the wheel is turning, cards sliding under a resting pointer each started their hover
  // transitions (zoom, glow, light sweep) and the custom cursor and sounds reacted to each one, every
  // frame of the scroll. Hover is held off until the wheel has been still for 150ms; then the card
  // under the pointer lights up as usual. Mouse wheels only: touch has no hover to hold.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const root = document.documentElement;
    let timer = 0;
    const onWheel = () => {
      if (!("wheeling" in root.dataset)) root.dataset.wheeling = "";
      window.clearTimeout(timer);
      timer = window.setTimeout(() => delete root.dataset.wheeling, 150);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.clearTimeout(timer);
      delete root.dataset.wheeling;
    };
  }, []);

  // Reset scroll + recalc triggers on route change.
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  // reducedMotion="user" makes every framer-motion animation respect the OS setting.
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
