// Style recalcs during a wheel scroll (desktop, ×2 CPU): how many, how many elements each, and which JS
// forced them (stack top), so the per-frame invalidation source can be found.
// usage: node stylerecalc.cjs <url>
const { chromium } = require("C:/Users/3SKRINO/.claude/skills/gstack/node_modules/playwright-core");
const url = process.argv[2];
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
  await cdp.send("Tracing.start", { traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.stack", "blink.invalidation", "disabled-by-default-devtools.timeline.invalidationTracking"] }, transferMode: "ReportEvents" });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.mouse.move(720, 450);
  for (let y = 0; y < Math.min(H, 6000); y += 100) { await p.mouse.wheel(0, 100); await p.waitForTimeout(50); }
  await p.waitForTimeout(500);
  await cdp.send("Tracing.end");
  await traced;
  const mains = new Set(events.filter((e) => e.name === "thread_name" && e.args?.name === "CrRendererMain").map((e) => e.pid + ":" + e.tid));
  const ul = events.filter((e) => e.name === "UpdateLayoutTree" && e.ph === "X" && mains.has(e.pid + ":" + e.tid));
  const buckets = {};
  let total = 0;
  for (const e of ul) {
    const n = e.args?.elementCount ?? 0;
    const k = n > 1000 ? ">1000" : n > 200 ? "200-1000" : n > 20 ? "20-200" : "<=20";
    buckets[k] = buckets[k] || { n: 0, ms: 0 };
    buckets[k].n++; buckets[k].ms += e.dur / 1000; total += e.dur / 1000;
  }
  console.log("UpdateLayoutTree:", ul.length, "events,", total.toFixed(0), "ms", JSON.stringify(buckets));
  // invalidation sources
  const inv = {};
  for (const e of events) {
    if (!/StyleRecalcInvalidationTracking|StyleInvalidatorInvalidationTracking|ScheduleStyleInvalidationTracking/.test(e.name)) continue;
    const d = e.args?.data || {};
    const k = e.name.replace("InvalidationTracking", "") + " " + (d.reason || d.invalidationList?.[0]?.classes?.join(".") || d.changedClass || d.changedAttribute || d.changedId || d.changedPseudo || "") + " @" + (d.nodeName || "") + " " + (d.stackTrace?.[0] ? d.stackTrace[0].url.split("/").pop() + ":" + d.stackTrace[0].columnNumber + " " + d.stackTrace[0].functionName : "");
    inv[k] = (inv[k] || 0) + 1;
  }
  for (const [k, v] of Object.entries(inv).sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(String(v).padStart(6), k.slice(0, 200));
  await b.close();
})();
