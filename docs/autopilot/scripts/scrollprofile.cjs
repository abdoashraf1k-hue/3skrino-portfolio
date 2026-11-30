// CPU profile of a full wheel scroll through a page (desktop, ×2 CPU); self time by script and function.
// usage: node scrollprofile.cjs <url>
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
  await cdp.send("Profiler.enable");
  await cdp.send("Profiler.setSamplingInterval", { interval: 200 });
  await cdp.send("Profiler.start");
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.mouse.move(720, 450);
  for (let y = 0; y < H; y += 100) { await p.mouse.wheel(0, 100); await p.waitForTimeout(50); }
  await p.waitForTimeout(1000);
  const { profile } = await cdp.send("Profiler.stop");
  const byId = new Map(profile.nodes.map((n) => [n.id, n]));
  const self = new Map(); const dt = profile.timeDeltas; let i = 0;
  for (const s of profile.samples) self.set(s, (self.get(s) || 0) + (dt[i++] || 0));
  const byUrl = {}, byFn = {};
  for (const [id, us] of self) {
    const cf = byId.get(id).callFrame;
    const u = cf.url ? cf.url.replace(/^https?:\/\/[^/]+/, "").replace(/\?.*$/, "") : "(" + cf.functionName + ")";
    byUrl[u] = (byUrl[u] || 0) + us;
    const k = (cf.functionName || "(anon)") + " @ " + u.split("/").pop() + ":" + cf.lineNumber + ":" + cf.columnNumber;
    byFn[k] = (byFn[k] || 0) + us;
  }
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${(v / 1000).toFixed(0).padStart(6)} ms  ${k}`).join("\n");
  console.log("== self time by script\n" + top(byUrl, 14));
  console.log("== top functions\n" + top(byFn, 25));
  await b.close();
})();
