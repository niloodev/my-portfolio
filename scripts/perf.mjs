#!/usr/bin/env node
// Lab Core Web Vitals of the production build: LCP, CLS and TBT (the lab stand-in for INP), with the CPU
// slowed 4x and a mobile network, plus the JavaScript the page loads. Usage: node scripts/perf.mjs
// (`next start` on :3100, or SITE=...; CHROME for a local Chromium).
import { chromium } from "@playwright/test";

const SITE = process.env.SITE || "http://127.0.0.1:3100";
const PAGES = (process.env.PAGES || "/,/about,/work/onofre-ai-sales-agent,/projects,/pt/projects/frog-ui").split(",");
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });

for (const [label, viewport] of [["mobile", { width: 390, height: 844 }], ["desktop", { width: 1440, height: 900 }]]) {
  for (const path of PAGES) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: label === "mobile" ? 3 : 1 });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    let js = 0;
    page.on("response", async (r) => {
      if (r.request().resourceType() === "script") js += Number(r.headers()["content-length"] || (await r.body().catch(() => Buffer.alloc(0))).length);
    });
    await page.addInitScript(() => {
      window.__perf = { lcp: 0, cls: 0, tbt: 0, lcpEl: "" };
      new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__perf.lcp = e.startTime; window.__perf.lcpEl = e.element?.className?.toString().slice(0, 40) || e.element?.tagName; } }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.tbt += Math.max(0, e.duration - 50); }).observe({ type: "longtask", buffered: true });
    });
    await page.goto(SITE + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    const p = await page.evaluate(() => window.__perf);
    console.log(`${label.padEnd(7)} ${path.padEnd(32)} LCP ${Math.round(p.lcp)} ms (${p.lcpEl})  CLS ${p.cls.toFixed(3)}  TBT ${Math.round(p.tbt)} ms  JS ${Math.round(js / 1024)} KB`);
    await ctx.close();
  }
}
await browser.close();
