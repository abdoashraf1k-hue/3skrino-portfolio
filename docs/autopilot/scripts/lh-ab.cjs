// A/B Lighthouse: alternates runs between two URLs so machine load affects both equally; prints medians.
// usage: LH=<lighthouse/cli/index.js> node lh-ab.cjs <urlA> <urlB> <mobile|desktop> [runs=5]
const { execFileSync } = require("child_process");
const fs = require("fs");
const [A, B, form, runsArg] = process.argv.slice(2);
const runs = +(runsArg || 5);
const chrome = process.env.LOCALAPPDATA + "/ms-playwright/chromium-1208/chrome-win64/chrome.exe";
const res = { A: [], B: [] };
const one = (url) => {
  const file = `${process.env.TEMP}/lh-${Date.now()}.json`;
  const args = [process.env.LH, url, "--only-categories=performance", "--output=json", `--output-path=${file}`, "--quiet", "--chrome-flags=--headless=new", "--blocked-url-patterns=*/media/*"];
  if (form === "desktop") args.push("--preset=desktop");
  execFileSync(process.execPath, args, { env: { ...process.env, CHROME_PATH: chrome }, stdio: "ignore" });
  const r = JSON.parse(fs.readFileSync(file, "utf8")); fs.unlinkSync(file);
  const a = r.audits;
  return { score: Math.round(r.categories.performance.score * 100), lcp: Math.round(a["largest-contentful-paint"].numericValue), tbt: Math.round(a["total-blocking-time"].numericValue), cls: +a["cumulative-layout-shift"].numericValue.toFixed(3), si: Math.round(a["speed-index"].numericValue), kb: Math.round(a["total-byte-weight"].numericValue / 1024), mainMs: Math.round(a["mainthread-work-breakdown"].numericValue), bootMs: Math.round(a["bootup-time"].numericValue) };
};
for (let i = 0; i < runs; i++) { res.A.push(one(A)); res.B.push(one(B)); }
const med = (arr, k) => arr.map((o) => o[k]).sort((x, y) => x - y)[Math.floor(arr.length / 2)];
for (const k of ["A", "B"]) console.log(k, JSON.stringify(Object.fromEntries(Object.keys(res[k][0]).map((m) => [m, med(res[k], m)]))));
