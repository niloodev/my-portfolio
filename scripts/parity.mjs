#!/usr/bin/env node
// Side-by-side captures of the frozen prototype and the Next site (stage 3 parity check).
// Usage: node scripts/parity.mjs [outDir]   (prototype on :4321, `next start` on :3100; override with PROTO / SITE)
// Also reports windows that scroll and windows that end under the task bar.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const out = process.argv[2] || ".impeccable/review/parity";
const PROTO = process.env.PROTO || "http://127.0.0.1:4321/";
const SITE = process.env.SITE || "http://127.0.0.1:3100";
const executablePath = process.env.CHROME || undefined;
mkdirSync(out, { recursive: true });

const SIZES = { 1440: [1440, 900], 1366: [1366, 768], 1280: [1280, 720], 1100: [1100, 800], 1024: [1024, 768], 768: [768, 1024], 390: [390, 844] };
const ROUTES = (process.env.ROUTES || "/,/#featured-work,/about,/work,/work/onofre-ai-sales-agent#what-i-did,/work/okn-news-portals,/projects,/projects/frog-ui#technical-decisions,/pt")
  .split(",");
const widths = (process.env.SIZES || "1440,1366,390").split(",");

const browser = await chromium.launch({ executablePath });
const report = [];
for (const w of widths) {
  const [width, height] = SIZES[w];
  for (const route of ROUTES) {
    const [path, hash] = route.split("#");
    const name = `${(path.replace(/\//g, "_") || "_home").replace(/^_/, "") || "home"}${hash ? `-${hash}` : ""}-${w}`;
    for (const [side, url] of [
      ["proto", `${PROTO}?p=${encodeURIComponent(path || "/")}${hash ? `#${hash}` : ""}`],
      ["next", `${SITE}${path || "/"}${hash ? `#${hash}` : ""}`],
    ]) {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.goto(url, { waitUntil: "networkidle" });
      await page.waitForTimeout(1600);
      await page.screenshot({ path: join(out, `${name}-${side}.png`) });
      const facts = await page.evaluate(() => {
        const screen = document.querySelector(".screen.is-on");
        const task = document.querySelector(".taskbar")?.getBoundingClientRect().top ?? innerHeight;
        const wins = [...(screen?.querySelectorAll(".win") || [])].filter((x) => getComputedStyle(x).display !== "none");
        return {
          tab: document.querySelector(".task.is-on")?.textContent?.trim() || document.querySelector(".tasks__current")?.textContent?.trim(),
          windows: wins.map((x) => x.querySelector(".frog-window__title, [class*=title]")?.textContent?.trim()).filter(Boolean),
          scrolls: wins.filter((x) => x.querySelector('.win__body[data-scroll]')).length,
          under: wins.filter((x) => x.getBoundingClientRect().bottom > task + 1).length,
          scale: screen?.querySelector(".desk")?.getAttribute("data-scale"),
        };
      });
      report.push({ name, side, ...facts });
      await page.close();
    }
  }
}
await browser.close();
writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 1));
for (let i = 0; i < report.length; i += 2) {
  const [a, b] = [report[i], report[i + 1]];
  const same = JSON.stringify({ ...a, side: 0 }) === JSON.stringify({ ...b, side: 0 });
  console.log(`${same ? "same" : "DIFF"}  ${a.name}${same ? "" : `\n  proto ${JSON.stringify(a)}\n  next  ${JSON.stringify(b)}`}`);
}
