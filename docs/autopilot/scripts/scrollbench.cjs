// Scroll-smoothness benchmark for one page. Scrolls the whole page with real input (mouse wheel on
// desktop so Lenis engages, touch-style scrollBy on the phone profile), records every frame interval
// with rAF and a DevTools trace of the scroll, and prints:
//   frames, dropped frames (>1.5 × the frame budget), p95 frame time, long tasks, and main-thread
//   time by event type (script / style / layout / paint) during the scroll.
// Also reports idle rAF calls in 3 s after the scroll, and videos present / loading.
// usage: node scrollbench.cjs <url> [desktop|mobile] [runs=1]
// Direct /media/** requests (B2) are blocked as in every autopilot script.
const { chromium } = require("C:/Users/3SKRINO/.claude/skills/gstack/node_modules/playwright-core");
const url = process.argv[2];
const prof = process.argv[3] || "desktop";
const runs = +(process.argv[4] || 1);
const P = {
  desktop: { viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1, cpu: 2 },
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, cpu: 4 },
}[prof];

const KEEP = /^(UpdateLayoutTree|Layout|Paint|PrePaint|Layerize|FunctionCall|TimerFire|FireAnimationFrame|EventDispatch|HitTest|Commit|RunMicrotasks|IntersectionObserverController::computeIntersections|MajorGC|MinorGC|ImageDecodeTask|Decode Image)$/;

(async () => {
  const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + "/ms-playwright/chromium-1208/chrome-win64/chrome.exe" });
  const all = [];
  for (let run = 0; run < runs; run++) {
    const c = await b.newContext({ viewport: P.viewport, isMobile: P.isMobile, hasTouch: P.hasTouch, deviceScaleFactor: P.deviceScaleFactor });
    await c.route((u) => u.pathname.startsWith("/media/"), (r) => r.abort());
    // Experiments: CSS=<rules> injects a stylesheet into the page (e.g. to switch one suspect off).
    if (process.env.CSS) await c.addInitScript((css) => addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = css; document.head.append(s); }), process.env.CSS);
    const p = await c.newPage();
    if (process.env.REDUCED) await p.emulateMedia({ reducedMotion: "reduce" });
    const cdp = await c.newCDPSession(p);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: P.cpu });
    await p.goto(url, { waitUntil: "load", timeout: 90000 });
    await p.waitForTimeout(3000);
    const height = await p.evaluate(() => document.documentElement.scrollHeight);

    const events = [];
    cdp.on("Tracing.dataCollected", (d) => events.push(...d.value));
    const traced = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
    await cdp.send("Tracing.start", { traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "blink"] }, transferMode: "ReportEvents" });

    await p.evaluate(() => {
      window.__f = [];
      let last = 0;
      window.__run = true;
      const tick = (t) => { if (last) window.__f.push(t - last); last = t; if (window.__run) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    const t0 = Date.now();
    if (prof === "desktop") {
      await p.mouse.move(P.viewport.width / 2, P.viewport.height / 2);
      // ~100px wheel notches every 50ms: a brisk but ordinary scroll
      for (let y = 0; y < height; y += 100) { await p.mouse.wheel(0, 100); await p.waitForTimeout(50); }
    } else {
      // finger-speed scroll: 40px every frame-ish
      await p.evaluate(async () => {
        const H = document.documentElement.scrollHeight;
        for (let y = 0; y < H; y += 40) { window.scrollBy(0, 40); await new Promise((r) => requestAnimationFrame(r)); }
      });
    }
    await p.waitForTimeout(1500);
    const scrollMs = Date.now() - t0;
    const frames = await p.evaluate(() => { window.__run = false; return window.__f; });
    await cdp.send("Tracing.end");
    await traced;

    // idle rAF after the scroll
    const idle = await p.evaluate(async () => {
      let n = 0;
      const orig = window.requestAnimationFrame;
      window.requestAnimationFrame = (cb) => { n++; return orig.call(window, cb); };
      await new Promise((r) => setTimeout(r, 3000));
      window.requestAnimationFrame = orig;
      const vids = [...document.querySelectorAll("video")];
      return { raf: n, videos: vids.length, videosLoading: vids.filter((v) => v.networkState === 2 || v.readyState > 0).length, videosPlaying: vids.filter((v) => !v.paused).length };
    });

    const mains = new Set(events.filter((e) => e.name === "thread_name" && e.args?.name === "CrRendererMain").map((e) => e.pid + ":" + e.tid));
    const sum = {};
    let longTasks = 0;
    for (const e of events) {
      if (e.ph !== "X" || !mains.has(e.pid + ":" + e.tid) || !e.dur) continue;
      if (e.name === "RunTask" && e.dur > 50000) longTasks++;
      if (!KEEP.test(e.name)) continue;
      sum[e.name] = (sum[e.name] || 0) + e.dur / 1000;
    }
    const budget = 1000 / 60;
    const sorted = [...frames].sort((a, b) => a - b);
    const dropped = frames.filter((f) => f > budget * 1.5).length;
    const r = {
      frames: frames.length,
      dropped,
      droppedPct: +((dropped / frames.length) * 100).toFixed(1),
      p95: +sorted[Math.floor(sorted.length * 0.95)].toFixed(1),
      worst: +sorted[sorted.length - 1].toFixed(0),
      longTasks,
      scrollMs,
      main: Object.fromEntries(Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => [k, Math.round(v)])),
      idle,
    };
    all.push(r);
    console.log(JSON.stringify(r));
    await c.close();
  }
  if (runs > 1) {
    const med = (k) => all.map((r) => r[k]).sort((a, b) => a - b)[Math.floor(all.length / 2)];
    console.log(`median: dropped ${med("droppedPct")}%  p95 ${med("p95")}ms  longTasks ${med("longTasks")}`);
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
