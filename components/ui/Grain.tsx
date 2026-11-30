"use client";

import { useEffect, useRef } from "react";
import { useCinematic, useEffectActive } from "@/lib/cinematic";

const SCALE = 4; // render at 1/4 resolution, upscale via CSS
const FPS = 12;
/** Pre-rendered noise frames to pick from. */
const POOL = 8;

/**
 * Film grain over the whole site. By default its strength is the theme's
 * (admin → Theme → grain); admin → Effects → Film grain takes over with its
 * own intensity, flicker rate and dust. Reduced motion: one static frame.
 */
export default function Grain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { filmGrain } = useCinematic().effects;
  const active = useEffectActive("filmGrain");
  const tune = useRef({ fps: FPS, dust: 0 });

  useEffect(() => {
    tune.current = active ? { fps: filmGrain.flicker, dust: filmGrain.dust } : { fps: FPS, dust: 0 };
  }, [active, filmGrain.flicker, filmGrain.dust]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let frame = 0;
    let last = 0;
    let visible = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = () => {
      if (!visible || reduced || frame) return;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    // A pool of pre-rendered noise frames: each tick blits a random one (a GPU copy) instead of
    // generating fresh noise pixel by pixel on the main thread. Picked at random, never the same
    // twice in a row, so there's no visible loop.
    let pool: HTMLCanvasElement[] = [];
    let shown = -1;

    const noiseFrame = (w: number, h: number) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const cx = c.getContext("2d");
      if (!cx) return c;
      const image = cx.createImageData(w, h);
      const data = image.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
      cx.putImageData(image, 0, 0);
      return c;
    };

    const resize = () => {
      const w = Math.ceil(window.innerWidth / SCALE);
      const h = Math.ceil(window.innerHeight / SCALE);
      // Phones fire resize as the URL bar slides in and out while scrolling; only rebuild for a real change.
      if (pool.length && w === canvas.width && h === canvas.height) return;
      canvas.width = w;
      canvas.height = h;
      pool = Array.from({ length: POOL }, () => noiseFrame(canvas.width, canvas.height));
      draw();
    };

    const draw = () => {
      if (!pool.length) return;
      let next = (Math.random() * pool.length) | 0;
      if (next === shown) next = (next + 1) % pool.length;
      shown = next;
      ctx.drawImage(pool[next], 0, 0);
      // Dust: a few dark specks and the odd hair, different every frame.
      const dust = tune.current.dust;
      if (dust > 0) {
        const n = Math.round(dust * 28);
        for (let i = 0; i < n; i++) {
          ctx.fillStyle = Math.random() < 0.7 ? "#000" : "#fff";
          ctx.beginPath();
          ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, 0.4 + Math.random() * 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
        if (Math.random() < dust * 0.25) {
          ctx.strokeStyle = "#000";
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          const x = Math.random() * canvas.width;
          const y = Math.random() * canvas.height;
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + 6 - Math.random() * 12, y + 4, x + 8 - Math.random() * 16, y + 10 + Math.random() * 6);
          ctx.stroke();
        }
      }
    };

    const loop = (t: number) => {
      frame = requestAnimationFrame(loop);
      if (t - last < 1000 / tune.current.fps) return;
      last = t;
      draw();
    };

    resize();
    window.addEventListener("resize", resize);
    const hero = document.querySelector("#home");
    const observer = hero && "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible) start();
          else stop();
        }, { threshold: 0 })
      : null;
    observer?.observe(hero!);
    if (!hero) start();

    return () => {
      stop();
      observer?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[90] h-full w-full mix-blend-overlay [image-rendering:pixelated]"
      style={{ opacity: active ? filmGrain.intensity * 2.2 : "var(--grain-opacity)", willChange: "transform", contain: "layout style" }}
      // Strength: the theme's grain (data/site-config.ts → theme.grain), or the Film grain effect's intensity.
    />
  );
}
