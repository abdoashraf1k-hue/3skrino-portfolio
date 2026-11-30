// Functional checks for the scroll-performance changes. usage: node verify-scroll-perf.cjs <base>
const { chromium } = require("C:/Users/3SKRINO/.claude/skills/gstack/node_modules/playwright-core");
const base = process.argv[2] || "http://localhost:3100";
const ok = (name, pass, extra = "") => console.log(`${pass ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + "/ms-playwright/chromium-1208/chrome-win64/chrome.exe" });
  const c = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await c.route((u) => u.pathname.startsWith("/media/"), (r) => r.abort());
  const p = await c.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => { if (m.type() === "error" && !/media|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.goto(base + "/", { waitUntil: "load" });
  await p.waitForTimeout(2000);
  const hidden = () => p.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => e.style.opacity === "0").length);
  ok("reveal: elements wait hidden below the fold", (await hidden()) > 20, `hidden=${await hidden()}`);
  // Jump straight to the bottom: everything above must reveal too.
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await p.waitForTimeout(2500);
  ok("reveal: jump to bottom reveals everything", (await hidden()) === 0, `hidden=${await hidden()}`);
  // Ring + rail + progress follow the page.
  const ui = await p.evaluate(() => ({
    ring: document.querySelector('button[aria-label="Back to top"] circle.text-accent')?.getAttribute("stroke-dashoffset"),
    fills: [...document.querySelectorAll('nav[aria-label="Page sections"] span.origin-top')].map((e) => e.style.transform),
    bar: document.querySelector('div.fixed[class*="h-[3px]"]')?.style.transform,
    shown: document.querySelector('button[aria-label="Back to top"]')?.getAttribute("aria-hidden"),
  }));
  ok("ring: near full at the bottom", +ui.ring < 5, `dashoffset=${ui.ring}`);
  ok("rail: read sections are full", ui.fills.length >= 3 && ui.fills.slice(0, -1).every((t) => t === "scaleY(1)"), JSON.stringify(ui.fills));
  ok("progress bar: ~full", /scaleX\(0\.9|scaleX\(1|none/.test(ui.bar || ""), ui.bar);
  ok("scroll-top: shown past half", ui.shown !== "true", `aria-hidden=${ui.shown}`);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(1500);
  const top = await p.evaluate(() => document.querySelector('button[aria-label="Back to top"] circle.text-accent')?.getAttribute("stroke-dashoffset"));
  ok("ring: empty back at the top", +top > 115, `dashoffset=${top}`);
  // Marquee pauses off screen, runs on screen.
  const mq = await p.evaluate(() => document.querySelector(".marquee")?.hasAttribute("data-offscreen"));
  await p.evaluate(() => window.scrollTo(0, 6000));
  await p.waitForTimeout(800);
  const mq2 = await p.evaluate(() => document.querySelector(".marquee")?.hasAttribute("data-offscreen"));
  ok("marquee: runs on screen, pauses off screen", mq === false && mq2 === true, `${mq} → ${mq2}`);
  const feat = await p.evaluate(() => [...document.querySelectorAll(".card-featured")].map((e) => { const r = e.getBoundingClientRect(); const vis = r.bottom > -200 && r.top < innerHeight + 200; return vis === !e.hasAttribute("data-offscreen"); }).every(Boolean));
  ok("featured borders: paused exactly when off screen", feat);
  // Wheel: hover is held while the wheel turns, back after.
  await p.mouse.move(700, 450);
  await p.mouse.wheel(0, 200);
  const w1 = await p.evaluate(() => document.documentElement.hasAttribute("data-wheeling"));
  await p.waitForTimeout(400);
  const w2 = await p.evaluate(() => document.documentElement.hasAttribute("data-wheeling"));
  ok("wheel: hover held while wheeling, released after", w1 && !w2, `${w1} → ${w2}`);
  // Tilt: hover promotes, leaving returns to a flat unpromoted tile.
  await p.waitForTimeout(1500); // let Lenis finish easing the wheel, or it pulls the page back
  await p.evaluate(() => window.scrollTo(0, document.getElementById("vertical-cuts").getBoundingClientRect().top + scrollY + 300));
  await p.waitForTimeout(1500);
  const box = await p.evaluate(() => { const t = [...document.querySelectorAll(".bento-tilt")].find((e) => { const r = e.getBoundingClientRect(); const cy = (r.top + r.bottom) / 2; return e.querySelector("video, [aria-hidden] video") === null && cy > 150 && cy < innerHeight - 150 && e.closest("a, [data-cat]") !== null; }) ?? [...document.querySelectorAll(".bento-tilt")].find((e) => { const r = e.getBoundingClientRect(); const cy = (r.top + r.bottom) / 2; return cy > 150 && cy < innerHeight - 150; }); const r = t.getBoundingClientRect(); t.id = "__t"; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await p.mouse.move(box.x, box.y, { steps: 4 });
  await p.mouse.move(box.x + 30, box.y + 20, { steps: 4 });
  await p.waitForTimeout(300);
  const t1 = await p.evaluate(() => ({ tilt: document.getElementById("__t").hasAttribute("data-tilt"), tf: getComputedStyle(document.getElementById("__t")).transform }));
  const vids = await p.evaluate(() => document.querySelectorAll("video").length);
  await p.mouse.move(5, 5, { steps: 4 });
  await p.waitForTimeout(1200);
  const t2 = await p.evaluate(() => ({ tilt: document.getElementById("__t").hasAttribute("data-tilt"), tf: getComputedStyle(document.getElementById("__t")).transform }));
  ok("tilt: tilts on hover", t1.tilt && t1.tf !== "none", t1.tf.slice(0, 40));
  ok("tilt: flat + unpromoted after leaving", !t2.tilt && t2.tf === "none", t2.tf);
  ok("hover preview: clip mounts after a rested hover", vids >= 1, `videos=${vids}`);
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await p.waitForTimeout(1200);
  ok("hover preview: clip released once scrolled away", (await p.evaluate(() => document.querySelectorAll("video").length)) === 0);
  for (const path of ["/vertical-cuts", "/horizontal-cuts", "/ai-cuts", "/work/restaurants/gad", "/work/sports", "/about", "/contact", "/search", "/admin"]) {
    const r = await p.goto(base + path, { waitUntil: "load" });
    await p.waitForTimeout(1200);
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await p.waitForTimeout(1500);
    const h = await hidden();
    ok(`page ${path}`, r.status() < 400 && (path === "/admin" || h === 0), `status=${r.status()} hidden=${h}`);
  }
  ok("no page errors", errs.length === 0, errs.slice(0, 5).join(" | "));
  await b.close();
})();
