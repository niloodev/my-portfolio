#!/usr/bin/env node
// Motion parity with the frozen prototype (design/STAGE.md): runs the same stage scenarios on both and compares,
// frame by frame (one requestAnimationFrame log, ~16 ms), which windows animate, with which keyframes, for how
// long, and when the screens power off and on. Usage: node scripts/motion-parity.mjs
// (prototype on :4321, `next start` on :3100; override with PROTO / SITE; CHROME for a local Chromium).
import { chromium } from "@playwright/test";

const PROTO = process.env.PROTO || "http://127.0.0.1:4321/";
const SITE = process.env.SITE || "http://127.0.0.1:3100";
const TOL = Number(process.env.TOL || 34); // two frames

// Installed before any page script: logs every window animation and every change of the active screen.
const recorder = () => {
  const t0 = performance.now();
  window.__log = [];
  const t = () => Math.round(performance.now() - t0);
  for (const type of ["animationstart", "animationend", "animationcancel"])
    document.addEventListener(type, (e) => {
      const win = e.target.closest?.(".win");
      if (win && e.target === win) window.__log.push({ t: t(), ev: type.slice(9), name: e.animationName, win: win.dataset.win });
    }, true);
  let last = "";
  const frame = () => {
    const on = document.querySelector(".screen.is-on");
    const now = `${on?.id}|${document.querySelector(".task.is-on")?.textContent.trim()}|${on?.hasAttribute("data-settled") ? "settled" : "-"}`;
    if (now !== last) window.__log.push({ t: t(), ev: "screen", state: (last = now) });
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};

const SCENARIOS = [
  // The first power-on: Next starts earlier (the HTML comes from the server; the prototype fetches its copy first),
  // so only what runs and for how long is compared.
  { name: "boot", path: "/", ignoreStart: true, act: async () => {} },
  { name: "wheel-next", path: "/", act: async (p) => p.mouse.wheel(0, 120) },
  { name: "key-next", path: "/work/onofre-ai-sales-agent", act: async (p) => p.keyboard.press("PageDown") },
  { name: "fast-paging", path: "/work/okn-news-portals", act: async (p) => { for (let i = 0; i < 3; i++) { await p.keyboard.press("PageDown"); await p.waitForTimeout(90); } } },
  // Down and straight back: whether the exit had started is a race in both, so only the rule is compared:
  // coming back never powers the screen on again (no crt-in).
  { name: "back-and-forth", path: "/about", rule: true, act: async (p) => { await p.keyboard.press("PageDown"); await p.waitForTimeout(40); await p.keyboard.press("PageUp"); } },
];

async function run(browser, url, scenario) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(recorder);
  await page.goto(url, { waitUntil: "networkidle" });
  if (scenario.name !== "boot") {
    // Past the boot of both (the prototype boots later: it fetches content.json first), so the screen has settled.
    await page.waitForTimeout(2500);
    await page.evaluate(() => { window.__log.length = 0; window.__mark = performance.now(); });
    await page.mouse.move(700, 450);
    await scenario.act(page);
  }
  await page.waitForTimeout(1500);
  const log = await page.evaluate(() => window.__log);
  await page.close();
  // Times relative to the first event of the scenario.
  const t0 = log.length ? log[0].t : 0;
  return log.map((x) => ({ ...x, t: x.t - t0 }));
}

// What must match: the sequence of screens, and per window the keyframes and how long each one ran.
function summary(log) {
  // Which screen and tab, in order. The settled flag is left out: it flips a frame apart in the two
  // implementations and is only read when a screen powers off (the exits are compared below).
  const screens = log
    .filter((x) => x.ev === "screen")
    .map((x) => x.state.split("|").slice(0, 2).join("|"))
    .filter((x, i, all) => x !== all[i - 1]);
  const runs = {};
  for (const x of log.filter((y) => y.ev !== "screen")) {
    const k = `${x.win}:${x.name}`;
    runs[k] ??= [];
    if (x.ev === "start") runs[k].push({ start: x.t });
    else if (runs[k].length) Object.assign(runs[k][runs[k].length - 1], { [x.ev]: x.t });
  }
  return { screens, runs };
}

const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
let bad = 0;
for (const sc of SCENARIOS) {
  const proto = summary(await run(browser, `${PROTO}?p=${encodeURIComponent(sc.path)}`, sc));
  const next = summary(await run(browser, `${SITE}${sc.path}`, sc));
  const problems = [];
  if (!sc.ignoreStart && JSON.stringify(proto.screens) !== JSON.stringify(next.screens)) problems.push(`screens\n    proto ${proto.screens.join(" > ")}\n    next  ${next.screens.join(" > ")}`);
  const keys = sc.rule ? new Set() : new Set([...Object.keys(proto.runs), ...Object.keys(next.runs)]);
  if (sc.rule)
    for (const [side, r] of [["prototype", proto], ["Next", next]])
      if (Object.keys(r.runs).some((k) => k.endsWith("crt-in"))) problems.push(`${side} powered the screen on again`);
  for (const k of keys) {
    const a = proto.runs[k] || [], b = next.runs[k] || [];
    if (a.length !== b.length) { problems.push(`${k}: ${a.length} run(s) in the prototype, ${b.length} in Next`); continue; }
    a.forEach((ra, i) => {
      const rb = b[i];
      const da = (ra.end ?? ra.cancel) - ra.start, db = (rb.end ?? rb.cancel) - rb.start;
      // At boot the animationstart event can land late while hydration holds the main thread: a wider tolerance.
      const tol = sc.ignoreStart ? TOL * 2 : TOL;
      if ((!sc.ignoreStart && Math.abs(ra.start - rb.start) > tol) || Math.abs(da - db) > tol || !!ra.cancel !== !!rb.cancel)
        problems.push(`${k}#${i}: start ${ra.start} vs ${rb.start} ms, ran ${da} vs ${db} ms${ra.cancel || rb.cancel ? " (cancelled)" : ""}`);
    });
  }
  bad += problems.length;
  const n = Object.values(next.runs).flat().length;
  console.log(`${problems.length ? "DIFF" : "same"}  ${sc.name} (${n} window animations, ${next.screens.length} screen states)${problems.map((p) => `\n  ${p}`).join("")}`);
}
await browser.close();
process.exit(bad ? 1 : 0);
