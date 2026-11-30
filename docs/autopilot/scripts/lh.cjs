// Lighthouse (performance only), N runs, median. /media/** is blocked (B2 daily cap).
// Needs lighthouse installed somewhere: LH=<path to lighthouse/cli/index.js>.
// usage: node lh.cjs <url> <mobile|desktop> [runs=3]
const { execFileSync } = require("child_process");
const fs = require("fs");
const [url, form, runsArg] = process.argv.slice(2);
const runs = +(runsArg || 3);
const chrome = process.env.LOCALAPPDATA + "/ms-playwright/chromium-1208/chrome-win64/chrome.exe";
const out = [];
for (let i = 0; i < runs; i++) {
  const file = `${process.env.TEMP}/lh-${Date.now()}.json`;
  const args = [process.env.LH, url, "--only-categories=performance", "--output=json", `--output-path=${file}`, "--quiet", "--chrome-flags=--headless=new", "--blocked-url-patterns=*/media/*"];
  if (form === "desktop") args.push("--preset=desktop");
  execFileSync(process.execPath, args, { env: { ...process.env, CHROME_PATH: chrome }, stdio: "inherit" });
  const r = JSON.parse(fs.readFileSync(file, "utf8"));
  const a = r.audits;
  out.push({ score: Math.round(r.categories.performance.score * 100), fcp: Math.round(a["first-contentful-paint"].numericValue), lcp: Math.round(a["largest-contentful-paint"].numericValue), tbt: Math.round(a["total-blocking-time"].numericValue), cls: +a["cumulative-layout-shift"].numericValue.toFixed(3), si: Math.round(a["speed-index"].numericValue), kb: Math.round(a["total-byte-weight"].numericValue / 1024), mainMs: Math.round(a["mainthread-work-breakdown"].numericValue), jsKb: Math.round((a["resource-summary"]?.details?.items || []).find((x) => x.resourceType === "script")?.transferSize / 1024 || 0) });
  fs.unlinkSync(file);
}
const med = (k) => out.map((o) => o[k]).sort((a, b) => a - b)[Math.floor(out.length / 2)];
console.log(JSON.stringify(out));
console.log("median", JSON.stringify(Object.fromEntries(Object.keys(out[0]).map((k) => [k, med(k)]))));
