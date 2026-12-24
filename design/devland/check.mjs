// node design/devland/check.mjs: what goes through what, and what has no ground under it. Needs the server of the README.
import { chromium } from "@playwright/test";
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await b.newPage({ viewport: { width: 160, height: 100 } }); // only the solids matter here, not the picture
p.on("pageerror", (e) => console.log(e.message));
await p.goto(process.argv[2] ?? "http://localhost:3305/check.html");
await p.waitForSelector("body[data-ready]");
const { through, floating } = await p.evaluate(() => window.report());
for (const t of through) console.log(String(t.px).padStart(5), t.what.padEnd(34), t.when.padEnd(6), t.at.join(" "));
console.log("% of the feet with ground, when under 90:", floating);
await b.close();
