#!/usr/bin/env node
// Captures the review matrix of the prototype after every screen-on animation has settled.
// Usage: node design/prototype/capture.mjs [outDir] [baseUrl]
// Needs the prototype served (python3 -m http.server 4321 in design/prototype).
// Playwright comes from the sibling frog-ui repo; the browser from ~/.cache/ms-playwright.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const require = createRequire("/home/ezeq/projects-wsl/froggie-projects/frog-ui/package.json");
const { chromium } = require("playwright");

const out = process.argv[2] || ".impeccable/review";
const base = process.argv[3] || "http://127.0.0.1:4321/";
const executablePath = process.env.CHROME || "/home/ezeq/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
mkdirSync(out, { recursive: true });

const SIZES = { 1440: [1440, 900], 1280: [1280, 720], 768: [768, 1024], 390: [390, 844] };
const SHOTS = [
  ["home", "", [1440, 1280, 768, 390]],
  ["home-featured", "#featured-work", [1440, 1280, 390]],
  ["home-open-source", "#open-source", [1440, 768]],
  ["home-reviews", "#what-people-say", [1440]],
  ["home-end", "#lets-talk", [1440, 390]],
  ["onofre", "?p=/work/onofre-ai-sales-agent", [1440, 768, 390]],
  ["onofre-whatidid", "?p=/work/onofre-ai-sales-agent#what-i-did", [1440, 768, 390]],
  ["onofre-result", "?p=/work/onofre-ai-sales-agent#result", [1440]],
  ["cheesecake-whatidid", "?p=/work/cheesecake-labs-payload-mcp#what-i-did", [1440]],
  ["okn", "?p=/work/okn-news-portals#olhar-digital-pagespeed-from-78-to-98", [1440]],
  ["work", "?p=/work", [1440]],
  ["about", "?p=/about", [1440, 1280, 390]],
  ["about-end", "?p=/about#contact", [1440]],
  ["projects", "?p=/projects", [1440, 768, 390]],
  ["project-frogui", "?p=/projects/frog-ui", [1440]],
  ["project-frogui-decisions", "?p=/projects/frog-ui#technical-decisions", [1440]],
  ["pt", "?p=/pt", [1440, 390]],
];

const browser = await chromium.launch({ executablePath });
const written = [];
for (const [name, path, widths] of SHOTS) {
  for (const w of widths) {
    const [width, height] = SIZES[w];
    const page = await browser.newPage({ viewport: { width, height } });
    page.on("pageerror", (e) => console.error(`[${name}-${w}] pageerror: ${e.message}`));
    page.on("console", (m) => { if (m.type() === "error") console.error(`[${name}-${w}] console: ${m.text()}`); });
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForSelector(".screen.is-on", { timeout: 15000 });
    await page.waitForTimeout(1200); // tube-on 260 ms + Reveal delays
    const file = join(out, `${name}-${w}.png`);
    await page.screenshot({ path: file });
    written.push(file);
    await page.close();
  }
}
await browser.close();
console.log(written.join("\n"));
