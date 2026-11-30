// Phone variant of scrollcallbacks.cjs (390×844 @3x, ×4 CPU, rAF-paced scrollBy).
// every top-level FunctionCall / rAF / event / timer in the trace by its source location, and prints a
// snippet of the minified code there so it can be matched to the source.
// usage: node scrollcallbacks.cjs <url>
const { chromium } = require("C:/Users/3SKRINO/.claude/skills/gstack/node_modules/playwright-core");
const fs = require("fs");
const url = process.argv[2];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + "/ms-playwright/chromium-1208/chrome-win64/chrome.exe" });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  await c.route((u) => u.pathname.startsWith("/media/"), (r) => r.abort());
  const p = await c.newPage();
  const cdp = await c.newCDPSession(p);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await p.goto(url, { waitUntil: "load" });
  await p.waitForTimeout(3000);
  const events = [];
  cdp.on("Tracing.dataCollected", (d) => events.push(...d.value));
  const traced = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.start", { traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline"] }, transferMode: "ReportEvents" });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += 40) { window.scrollBy(0, 40); await new Promise((r) => requestAnimationFrame(r)); } });
  
  await p.waitForTimeout(1000);
  await cdp.send("Tracing.end");
  await traced;
  const mains = new Set(events.filter((e) => e.name === "thread_name" && e.args?.name === "CrRendererMain").map((e) => e.pid + ":" + e.tid));
  const by = {}; const ev = {};
  for (const e of events) {
    if (e.ph === "X" && e.dur && mains.has(e.pid + ":" + e.tid) && e.name === "EventDispatch") { const t = e.args?.data?.type; ev[t] = ev[t] || [0, 0]; ev[t][0] += e.dur / 1000; ev[t][1]++; } if (e.ph !== "X" || !e.dur || !mains.has(e.pid + ":" + e.tid) || e.name !== "FunctionCall") continue;
    const d = e.args?.data || {};
    const k = (d.url || "").replace(/^https?:\/\/[^/]+/, "") + ":" + d.lineNumber + ":" + d.columnNumber + " " + (d.functionName || "");
    by[k] = by[k] || { ms: 0, n: 0 };
    by[k].ms += e.dur / 1000; by[k].n++;
  }
  console.log(JSON.stringify(Object.fromEntries(Object.entries(ev).sort((a, b) => b[1][0] - a[1][0]).map(([k, v]) => [k, v.map(Math.round)])))); const rows = Object.entries(by).sort((a, b) => b[1].ms - a[1].ms).slice(0, 14);
  for (const [k, v] of rows) {
    console.log(`${v.ms.toFixed(0).padStart(6)} ms  ×${String(v.n).padStart(5)}  ${k}`);
    const m = k.match(/^(\/_next\/static\/chunks\/[^:]+):(\d+):(\d+)/);
    if (m) { const lines = fs.readFileSync(".next/static/chunks/" + m[1].split("/").pop(), "utf8").split("\n"); const s = lines[+m[2]] ?? lines[+m[2] - 1] ?? ""; console.log("          " + s.slice(+m[3], +m[3] + 220).replace(/\s+/g, " ")); }
  }
  await b.close();
})();
