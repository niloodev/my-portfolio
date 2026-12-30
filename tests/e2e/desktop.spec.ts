import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const tab = (page: Page) => page.locator(".task.is-on");
const ready = async (page: Page, url: string) => {
  await page.goto(url);
  await expect(page.locator(".screen.is-on .win").first()).toHaveAttribute("data-state", "shown");
  await page.waitForTimeout(700);
};

test("the keyboard walks the screens and the hash follows the confirmed one", async ({ page }) => {
  await ready(page, "/work/onofre-ai-sales-agent");
  const first = await tab(page).textContent();
  await page.keyboard.press("PageDown");
  await expect(tab(page)).not.toHaveText(first!);
  await expect.poll(() => page.evaluate(() => location.hash)).not.toBe("");
  await page.keyboard.press("End");
  await expect(page.locator(".task").last()).toHaveClass(/is-on/);
  await page.keyboard.press("Home");
  await expect(page.locator(".task").first()).toHaveClass(/is-on/);
});

test("a hash opens its screen", async ({ page }) => {
  await ready(page, "/work/okn-news-portals#result");
  await expect(page.locator(".screen.is-on")).toContainText(/Result/);
});

test("fast wheel: one gesture moves one screen, never a ping-pong (bug of v7)", async ({ page }) => {
  await ready(page, "/");
  const tabs = page.locator(".task");
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 120); // one fast gesture
  await page.waitForTimeout(600);
  await expect(tabs.nth(1)).toHaveClass(/is-on/);
});

test("every screen of a case has a named tab and next.md is never alone (bug of v7)", async ({ page }) => {
  for (const size of [[1440, 900], [1366, 768], [1280, 720]] as const) {
    await page.setViewportSize({ width: size[0], height: size[1] });
    for (const slug of ["alelo-pede-pronto-micro-frontend", "nextpress-headless-wordpress"]) {
      await ready(page, `/work/${slug}`);
      const labels = await page.locator(".task__label").allTextContents();
      expect(labels.every((l) => l.trim().length > 0), `${slug} ${size}`).toBe(true);
      await page.keyboard.press("End");
      await page.waitForTimeout(700);
      const wins = await page.locator(".screen.is-on .win").count();
      expect(wins, `${slug} ${size}`).toBeGreaterThan(1);
    }
  }
});

test("minimize then maximize opens the window with its content (bug of v7)", async ({ page }) => {
  await ready(page, "/about");
  const win = page.locator('.screen.is-on [data-win="hero"]');
  await win.getByRole("button", { name: /^Minimize/ }).click();
  await expect(win.locator(".win__body")).toBeHidden();
  await win.getByRole("button", { name: /^Maximize/ }).click();
  await expect(win).toHaveClass(/is-max/);
  await expect(win).not.toHaveClass(/is-shaded/);
  await expect(win.locator(".win__body")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(win).not.toHaveClass(/is-max/);
});

test("windows whose content has its own size cannot be maximized (bug of v7)", async ({ page }) => {
  await ready(page, "/about");
  await expect(page.locator('[data-win="photo"]').getByRole("button", { name: /^Maximize/ })).toBeDisabled();
});

test("closing a window puts it on the shelf and focuses its reopen button", async ({ page }) => {
  await ready(page, "/");
  const win = page.locator('.screen.is-on [data-win="featured"]');
  await win.getByRole("button", { name: /^Close/ }).click();
  await expect(win).toHaveCount(0);
  await expect(page.locator(".screen.is-on .shelf button")).toBeFocused();
});

test("a folder of decisions shows one at a time, with its visual", async ({ page }) => {
  await ready(page, "/work/onofre-ai-sales-agent#what-i-did");
  const docs = page.locator(".screen.is-on .parts-doc > article");
  await expect(docs.nth(1)).toHaveAttribute("inert", "");
  await page.locator(".screen.is-on .tree__item").nth(1).click();
  await expect(docs.nth(1)).toHaveClass(/is-on/);
  await expect(page.locator('.screen.is-on [data-win$="vis0"]')).toHaveCount(0); // approval.svg belongs to the first decision
});

test("a project without screens opens with a recorded session, that says its version and its day", async ({ page }) => {
  await ready(page, "/projects/tadpole-kit");
  const log = page.locator(".screen.is-on .win--vis-session");
  await expect(log).toContainText("verify: OK");
  await expect(log).toContainText("tadpole-kit 1.0.0");
  await expect(log.locator("time")).toHaveAttribute("datetime", "2026-12-30");
});

test("a request lights its files in the explorer and opens the code that would change", async ({ page }) => {
  await ready(page, "/projects/tadpole-kit#the-architecture-it-teaches");
  const x = page.locator(".screen.is-on .explorer");
  await expect(x.locator(".explorer__row.is-lit")).toHaveText(/PublishButton\.tsx/);
  await x.locator(".explorer__ask").nth(1).click();
  await expect(x.locator(".explorer__row.is-lit")).toHaveCount(2);
  await expect(x.locator(".explorer__tab")).toHaveText("PublishButton.hook.ts");
  await x.locator(".explorer__ask").nth(2).click();
  await expect(x.locator("mark")).toContainText(".max(300");
  await expect(page.locator(".screen.is-on .artcard a")).toHaveAttribute("href", "/notes/tadpole-kit");
});

test("install: the opening leads to it, every command is whole and copies itself", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await ready(page, "/projects/tadpole-kit");
  await page.locator('.screen.is-on .actions a[href="#install"]').click();
  const inst = page.locator(".screen.is-on .inst");
  await expect(inst).toBeVisible();
  for (const c of await inst.locator(".inst__cmd code").all()) expect(await c.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
  await inst.locator(".inst__cmd button").nth(1).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("/plugin install tadpole-kit@niloodev");
  await inst.getByRole("radio", { name: "Other agents" }).check();
  await expect(inst.locator(".inst__cmd code").first()).toHaveText("npx skills add niloodev/tadpole-kit");
});

test("on a small desk the opening keeps its window whole, and the next section goes to the next screen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await ready(page, "/projects/tadpole-kit");
  const cut = await page.locator(".screen.is-on .win__body").evaluateAll((els) => els.map((x) => x.scrollHeight - x.clientHeight).filter((x) => x > 1));
  expect(cut).toEqual([]);
});

test("the language link keeps the screen", async ({ page }) => {
  await ready(page, "/work/onofre-ai-sales-agent#result");
  await expect(page.locator("a.lang")).toHaveAttribute("href", "/pt/work/onofre-ai-sales-agent#resultado");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("switches screens without the tube", async ({ page }) => {
    await ready(page, "/");
    await page.keyboard.press("PageDown");
    await expect(page.locator(".task").nth(1)).toHaveClass(/is-on/);
    await expect(page.locator('.win[data-state="leaving"]')).toHaveCount(0);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("every screen and every decision is readable", async ({ page }) => {
    await page.goto("/pt/work/onofre-ai-sales-agent");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".parts-doc > article").last()).toBeVisible();
    await expect(page.getByText("Próximo case")).toBeVisible();
  });
  test("on a phone too: every window in the flow, none stacked on another", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/work/onofre-ai-sales-agent");
    await expect(page.locator("h1")).toBeVisible();
    const tops = await page.locator(".win").evaluateAll((ws) => ws.map((w) => Math.round(w.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(tops.length);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(3000);
  });
});

test("no Content-Security-Policy violation or console error on load and on a screen switch", async ({ page }) => {
  // Vercel Analytics and Speed Insights only exist on Vercel: their 404s (and the console lines about them) are expected here.
  const errors: string[] = [];
  page.on("response", (r) => {
    if (r.status() >= 400 && !r.url().includes("/_vercel/")) errors.push(`${r.status()} ${r.url()}`);
  });
  page.on("console", (m) => {
    if (m.type() === "error" && !/_vercel\/|status of 404/.test(m.text())) errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await ready(page, "/about");
  await page.keyboard.press("PageDown");
  await page.waitForTimeout(800);
  expect(errors).toEqual([]);
});

for (const url of ["/", "/about", "/work/onofre-ai-sales-agent", "/pt/projects/frog-devland", "/projects/tadpole-kit", "/projects/tadpole-kit#technical-decisions", "/projects/tadpole-kit#the-architecture-it-teaches", "/projects/tadpole-kit#install", "/pt/projects/tadpole-kit#quando-o-kit-muda"]) {
  test(`axe: no serious or critical violations on ${url}`, async ({ page }) => {
    await ready(page, url);
    const { violations } = await new AxeBuilder({ page }).include(".screen.is-on").include(".menubar").include(".taskbar").analyze();
    const bad = violations.filter((v) => ["serious", "critical"].includes(v.impact || ""));
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
  });
}

test("a malformed hash opens the page, never a blank screen", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await ready(page, "/#%E0%A4%A");
  await expect(page.locator("h1")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a deep link opens its section on a smaller desk too", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  for (const [path, id] of [["/projects/frog-ui", "technical-decisions"], ["/work/okn-news-portals", "stack"], ["/about", "how-i-work"]]) {
    await ready(page, `${path}#${id}`);
    await expect(page.locator(`.screen.is-on #${id}-h`), `${path}#${id}`).toHaveCount(1);
  }
});

test("ls notes always answers, with the articles or with where to look before the first one", async ({ page }) => {
  await ready(page, "/");
  const term = page.locator('.screen.is-on [data-win="shell"]');
  await term.getByRole("textbox").fill("ls notes");
  await term.getByRole("textbox").press("Enter");
  await expect(term).toContainText(/ls: notes: no such file\. Try ls work|ls notes\d{4}-/);
});

test("the wheel scrolls the terminal's history before it changes screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 760 });
  await ready(page, "/");
  const input = page.locator(".screen.is-on .win--term input");
  for (let i = 0; i < 6; i++) {
    await input.fill("help");
    await input.press("Enter");
  }
  // The history overflows: start at its top and wheel down. Without the fix the stage took the gesture.
  const scroller = await page.evaluateHandle(() => {
    const els = [...document.querySelectorAll(".screen.is-on .win--term *")] as HTMLElement[];
    const box = els.find((x) => /(auto|scroll)/.test(getComputedStyle(x).overflowY) && x.scrollHeight > x.clientHeight + 1)!;
    box.scrollTop = 0;
    return box;
  });
  const r = await scroller.evaluate((x) => {
    const b = (x as HTMLElement).getBoundingClientRect();
    return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  });
  await page.mouse.move(r.x, r.y);
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(500);
  await expect(page.locator(".task").first()).toHaveClass(/is-on/);
  expect(await scroller.evaluate((x) => (x as HTMLElement).scrollTop)).toBeGreaterThan(0);
});

test("the server HTML already has a window in front (a phone shows it before hydration)", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toMatch(/class="[^"]*\bwin is-front\b/);
});

for (const [width, height] of [[1350, 940], [412, 823]])
  test(`the titles are in order and the names say what is on screen, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const url of ["/projects/niloo-mcp", "/pt/work/onofre-ai-sales-agent"]) {
      await page.goto(url);
      await expect(page.locator(".screen.is-on[data-settled]")).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withRules(["heading-order", "label-content-name-mismatch"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`), url).toEqual([]);
    }
  });
