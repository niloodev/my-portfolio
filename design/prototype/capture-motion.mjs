#!/usr/bin/env node
// Records frame sequences of the screen stage for the motion review.
// Usage: node design/prototype/capture-motion.mjs [outDir] [baseUrl]
// Writes <outDir>/<scenario>[-reduced]/NN.png plus report.json with, per frame: time, screen classes,
// target tab, front window, desk scale, focus, hash, scroll, the scroll state of the watched window body,
// and the Reveal animation events (start/end/cancel per window) since the previous frame.
// Scenarios: stage-wheel, stage-keys, stage-tall (1280x720, a body that really scrolls), stage-jitter,
// stage-jitter-back (oscillates and ends on the first screen), stage-hash, win-manage (drag, shade, close, reset).
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const require = createRequire("/home/ezeq/projects-wsl/froggie-projects/frog-ui/package.json");
const { chromium } = require("playwright");
const out = process.argv[2] || ".impeccable/review/motion";
const base = process.argv[3] || "http://127.0.0.1:4321/";
const executablePath = process.env.CHROME || "/home/ezeq/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";

const watchAnimations = () => {
  window.__anim = [];
  const t0 = performance.now();
  for (const type of ["animationstart", "animationend", "animationcancel"]) {
    document.addEventListener(type, (e) => {
      const win = e.target.closest?.(".win");
      if (!win) return;
      window.__anim.push({ t: Math.round(performance.now() - t0), type: type.replace("animation", ""), name: e.animationName, win: win.dataset.win, screen: win.closest(".screen")?.id });
    }, true);
  }
};

const state = (watch) => {
  const body = watch ? document.querySelector(watch) : null;
  const anim = window.__anim ? window.__anim.splice(0) : [];
  return {
    screens: [...document.querySelectorAll(".screen")].map((s) => `${s.id}${s.classList.contains("is-on") ? "*" : ""}`).join(" "),
    windowsOn: document.querySelectorAll(".screen.is-on .win").length,
    windowsShown: document.querySelectorAll('.screen.is-on .win[data-state="shown"]').length,
    front: document.querySelector(".screen.is-on .win.is-front")?.dataset.win,
    scale: document.querySelector(".screen.is-on .desk")?.dataset.scale,
    task: document.querySelector(".task.is-on")?.textContent.trim(),
    active: document.activeElement?.tagName + (document.activeElement?.id ? "#" + document.activeElement.id : ""),
    activeVisible: (() => { const s = document.activeElement?.closest?.(".screen"); return s ? getComputedStyle(s).visibility : "n/a"; })(),
    hash: location.hash,
    scrollY: Math.round(scrollY),
    body: body ? { scrollTop: Math.round(body.scrollTop), scrollHeight: body.scrollHeight, clientHeight: body.clientHeight } : undefined,
    translate: document.querySelector(".screen.is-on .win.is-front")?.style.translate || "",
    anim,
  };
};

async function record(page, dir, action, { frames = 14, every = 45, watch } = {}) {
  mkdirSync(dir, { recursive: true });
  const log = [];
  const t0 = Date.now();
  await page.evaluate(() => { if (window.__anim) window.__anim.length = 0; });
  await page.screenshot({ path: join(dir, "00-before.png") });
  log.push({ frame: "00-before", t: 0, ...(await page.evaluate(state, watch)) });
  const pending = action();
  for (let i = 1; i <= frames; i++) {
    await page.waitForTimeout(every);
    // wait for the scroll to settle and two painted frames, so the pixels match the report
    await page.evaluate(() => new Promise((r) => { const t = setTimeout(r, 40); addEventListener("scrollend", () => { clearTimeout(t); r(); }, { once: true }); }));
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const name = String(i).padStart(2, "0");
    const top = await page.evaluate(() => Math.round(document.querySelector(".menubar").getBoundingClientRect().top));
    await page.screenshot({ path: join(dir, `${name}.png`) });
    log.push({ frame: name, t: Date.now() - t0, menubarTop: top, valid: top === 0, ...(await page.evaluate(state, watch)) });
  }
  await pending;
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(dir, "99-stable.png") });
  log.push({ frame: "99-stable", t: Date.now() - t0, ...(await page.evaluate(state, watch)) });
  const meta = await page.evaluate(() => ({ reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches, viewport: [innerWidth, innerHeight], url: location.href }));
  writeFileSync(join(dir, "report.json"), JSON.stringify({ ...meta, note: "frames with valid:false were taken while the page was still scrolling; do not judge them by pixel", frames: log }, null, 1));
}

const browser = await chromium.launch({ executablePath });
for (const reduced of [false, true]) {
  const suffix = reduced ? "-reduced" : "";
  const makeCtx = (width, height) => browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? "reduce" : "no-preference" });
  const ctx = await makeCtx(1440, 900);
  const open = async (path, c = ctx) => {
    const page = await c.newPage();
    await page.addInitScript(watchAnimations);
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1200);
    await page.mouse.move(800, 450);
    return page;
  };

  let page = await open("");
  await record(page, join(out, "stage-wheel" + suffix), async () => {
    for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(16); }
  }, { frames: 18 });
  await page.close();

  page = await open("");
  await record(page, join(out, "stage-keys" + suffix), async () => {
    await page.keyboard.press("ArrowDown"); await page.waitForTimeout(700);
    await page.keyboard.press("PageDown"); await page.waitForTimeout(700);
    await page.keyboard.press("End"); await page.waitForTimeout(500);
    await page.keyboard.press("Home");
  }, { frames: 40, every: 60 });
  await page.close();

  // A laptop screen, where the About intro really scrolls inside its window: wheel scrolls it, then chains.
  const small = await makeCtx(1280, 720);
  page = await open("?p=/about", small);
  const box = await page.evaluate(() => { const r = document.querySelector('.screen.is-on [data-win="hero"] .win__body').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.move(box.x, box.y);
  await record(page, join(out, "stage-tall" + suffix), async () => {
    for (let i = 0; i < 24; i++) { await page.mouse.wheel(0, 60); await page.waitForTimeout(40); }
  }, { frames: 30, every: 60, watch: '.screen.is-on [data-win="hero"] .win__body, [data-win="hero"] .win__body' });
  await page.close();
  page = await open("?p=/about", small);
  await page.evaluate(() => document.querySelector('[data-win="hero"]')?.click());
  await record(page, join(out, "stage-tall-keys" + suffix), async () => {
    for (let i = 0; i < 5; i++) { await page.keyboard.press("PageDown"); await page.waitForTimeout(300); }
  }, { frames: 26, every: 60, watch: '[data-win="hero"] .win__body' });
  await page.close();
  await small.close();

  for (const [name, pattern] of [["stage-jitter", [40, -40, 40, -40, 40]], ["stage-jitter-back", [40, -40, 40, -40]]]) {
    page = await open("");
    const geo = await page.evaluate(() => { const t = document.querySelector(".track"); return { top: t.getBoundingClientRect().top + scrollY, vh: innerHeight }; });
    const boundary = Math.round(geo.top + geo.vh * 0.85);
    await record(page, join(out, name + suffix), async () => {
      for (const dy of pattern) {
        await page.evaluate((y) => scrollTo({ top: y, behavior: "auto" }), boundary + dy);
        await page.waitForTimeout(35);
      }
    }, { frames: 16, every: 40 });
    await page.close();
  }

  page = await ctx.newPage();
  await page.addInitScript(watchAnimations);
  await page.goto(base + "?p=/#what-people-say", { waitUntil: "domcontentloaded" });
  await record(page, join(out, "stage-hash" + suffix), async () => {}, { frames: 16, every: 60 });
  await page.close();

  // Internal hash change: the contact shortcut on the home desktop moves the stage.
  page = await open("");
  await record(page, join(out, "hash-internal" + suffix), async () => { await page.click(".icon:last-child"); }, { frames: 16, every: 60 });
  await page.close();

  // Come back while the exit is still a bloom: cross the boundary, then return ~80 ms later.
  page = await open("");
  const g2 = await page.evaluate(() => { const t = document.querySelector(".track"); return { top: t.getBoundingClientRect().top + scrollY, vh: innerHeight }; });
  await record(page, join(out, "bloom-return" + suffix), async () => {
    const boundary = Math.round(g2.top + g2.vh * 0.85);
    await page.evaluate((y) => scrollTo({ top: y, behavior: "auto" }), boundary + 40);
    await page.waitForTimeout(80);
    await page.evaluate((y) => scrollTo({ top: y, behavior: "auto" }), boundary - 40);
  }, { frames: 16, every: 50 });
  await page.close();

  // Window manager: drag the terminal, shade the featured window, close it, then change screens and come back.
  page = await open("");
  await record(page, join(out, "win-manage" + suffix), async () => {
    const bar = await page.evaluate(() => { const r = document.querySelector('[data-win="shell"] .win__bar').getBoundingClientRect(); return { x: r.left + 120, y: r.top + r.height / 2 }; });
    await page.mouse.move(bar.x, bar.y); await page.mouse.down();
    for (let i = 1; i <= 8; i++) { await page.mouse.move(bar.x - i * 30, bar.y - i * 12); await page.waitForTimeout(16); }
    await page.mouse.up(); await page.waitForTimeout(300);
    await page.click('[data-win="featured"] .wctl button:nth-child(1)'); await page.waitForTimeout(400);
    await page.click('[data-win="featured"] .wctl button:nth-child(3)'); await page.waitForTimeout(500);
    await page.keyboard.press("ArrowDown"); await page.waitForTimeout(900);
    await page.keyboard.press("ArrowUp");
  }, { frames: 44, every: 70 });
  await page.close();
  await ctx.close();
}
await browser.close();
console.log(`motion captures in ${out}`);
