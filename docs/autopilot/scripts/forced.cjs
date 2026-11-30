// Forced (synchronous) style/layout during a wheel scroll: time by the JS frame that forced it.
// usage: node forced.cjs <url> [maxScrollPx=6000]
const { chromium } = require("C:/Users/3SKRINO/.claude/skills/gstack/node_modules/playwright-core");
const fs = require("fs");
const url = process.argv[2], max = +(process.argv[3] || 6000);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + "/ms-playwright/chromium-1208/chrome-win64/chrome.exe" });
  const c = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await c.route((u) => u.pathname.startsWith("/media/"), (r) => r.abort());
  const p = await c.newPage();
  const cdp = await c.newCDPSession(p);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 2 });
  await p.goto(url, { waitUntil: "load" });
  await p.waitForTimeout(3000);
  const events = [];
  cdp.on("Tracing.dataCollected", (d) => events.push(...d.value));
  const traced = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.start", { traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.stack"] }, transferMode: "ReportEvents" });
  await p.mouse.move(720, 450);
  for (let y = 0; y < max; y += 100) { await p.mouse.wheel(0, 100); await p.waitForTimeout(50); }
  await p.waitForTimeout(500);
  await cdp.send("Tracing.end");
  await traced;
  const mains = new Set(events.filter((e) => e.name === "thread_name" && e.args?.name === "CrRendererMain").map((e) => e.pid + ":" + e.tid));
  const by = {};
  let forced = 0, all = 0;
  for (const e of events) {
    if (e.ph !== "X" || !e.dur || !mains.has(e.pid + ":" + e.tid) || !/^(UpdateLayoutTree|Layout)$/.test(e.name)) continue;
    all += e.dur / 1000;
    const st = e.args?.beginData?.stackTrace;
    if (!st?.length) continue;
    forced += e.dur / 1000;
    const f = st[0];
    const k = e.name + " " + (f.functionName || "(anon)") + " @" + f.url.split("/").pop().split("?")[0] + ":" + f.lineNumber + ":" + f.columnNumber;
    by[k] = by[k] || [0, 0, f];
    by[k][0] += e.dur / 1000; by[k][1]++;
  }
  console.log(`style+layout ${all.toFixed(0)} ms, forced by JS ${forced.toFixed(0)} ms`);
  for (const [k, [ms, n, f]] of Object.entries(by).sort((a, b) => b[1][0] - a[1][0]).slice(0, 14)) {
    console.log(`${ms.toFixed(0).padStart(6)} ms ×${String(n).padStart(5)}  ${k}`);
    const m = f.url.match(/\/_next\/static\/chunks\/([^?]+)/);
    if (m) { const ls = fs.readFileSync(".next/static/chunks/" + m[1], "utf8").split("\n"); const s = ls[f.lineNumber] ?? ""; console.log("            " + s.slice(Math.max(0, f.columnNumber - 120), f.columnNumber + 120).replace(/\s+/g, " ")); }
  }
  await b.close();
})();
