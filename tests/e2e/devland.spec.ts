import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// devland.3d: nothing is downloaded before a yes, the islands take the desk, and leaving is always easy.
// No graphics card here: a small screen and no motion keep the drawing by software quick.
test.use({ viewport: { width: 800, height: 500 }, launchOptions: { ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } });
test.setTimeout(90_000);
const SLOW = { timeout: 30_000 };
const PAGE = "/projects/frog-devland#devland-3d";

const open = async (page: Page, url = PAGE) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const win = page.locator(".screen.is-on[data-settled] .win--scene");
  await expect(win).toBeVisible();
  return win;
};
const start = async (page: Page, url = PAGE, yes = "Run") => {
  const win = await open(page, url);
  await win.getByRole("button", { name: yes, exact: true }).click();
  await expect(page.locator(".islands.is-on")).toBeVisible(SLOW);
  return page.locator(".islands");
};
/** Answers the card that is open. A yes only counts after a moment, and the dangerous ones are pressed twice. */
const answer = async (page: Page, title: string, yes: boolean) => {
  const card = page.getByRole("dialog");
  await expect(card).toContainText(title, SLOW);
  await page.waitForTimeout(700);
  if (!yes) return card.locator(".ask__no").click();
  const button = card.locator(".ask__yes"), danger = await card.evaluate((e) => e.classList.contains("is-danger"));
  await button.click();
  if (!danger) return;
  await expect(button).toContainText(/Press again|Aperte de novo/);
  await page.waitForTimeout(600);
  await button.click();
};

test("three.js is only asked for after a yes, and a no tells the story in text", async ({ page }) => {
  const scripts: number[] = [];
  page.on("response", async (r) => {
    if (r.request().resourceType() === "script" && (await r.text().catch(() => "")).includes("WebGLRenderer")) scripts.push(1);
  });
  const win = await open(page);
  await win.getByRole("button", { name: "Don't run" }).click();
  await expect(win).toContainText("nothing was downloaded");
  await expect(win).toContainText("$ wsl --shutdown");
  expect(scripts).toHaveLength(0);
  const anyway = win.getByRole("button", { name: "Run it anyway" });
  await expect(anyway).toBeFocused();
  await anyway.click();
  await expect(page.locator(".islands.is-on")).toBeVisible(SLOW);
  expect(scripts.length).toBeGreaterThan(0);
});

test("the whole story: every problem solved, and the last yes opens the technical decisions", async ({ page }) => {
  const islands = await start(page);
  await expect(page.locator(".task--app")).toContainText("devland.3d");
  await expect(page.locator(".screen.is-on")).toHaveAttribute("inert", "");
  await islands.getByRole("button", { name: /RAM maxed out/ }).click();
  await answer(page, "Shuts WSL down", true);
  await islands.getByRole("button", { name: /Disk full/ }).click(SLOW);
  await answer(page, "Deletes files", true);
  await islands.getByRole("button", { name: /5 open terminals/ }).click(SLOW);
  await answer(page, "Ends the three idle sessions", true);
  await answer(page, "Creates a task", false);
  await answer(page, "opens the technical decisions", true);
  await expect(islands).toHaveCount(0, SLOW);
  await expect(page.locator(".screen.is-on")).toContainText("A CPU renderer by default");
  await expect(page.locator(".screen.is-on")).not.toHaveAttribute("inert", "");
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#technical-decisions");
});

test("in Portuguese the last yes opens the same section, by its own address", async ({ page }) => {
  const islands = await start(page, "/pt/projects/frog-devland#devland-3d", "Rodar");
  for (const problem of [/RAM no talo/, /Disco cheio/, /5 terminais abertos/]) {
    await islands.getByRole("button", { name: problem }).click(SLOW);
    await answer(page, "Rodar este comando?", true);
  }
  await answer(page, "Usar esta ferramenta?", false);
  await answer(page, "Arrumar este site?", true);
  await expect(islands).toHaveCount(0, SLOW);
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#decisoes-tecnicas");
});

test("the keyboard alone, in Portuguese: the card takes the focus, and closing gives it back", async ({ page }) => {
  const win = await open(page, "/pt/projects/frog-devland#devland-3d");
  await win.getByRole("button", { name: "Rodar", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".islands.is-on")).toBeVisible(SLOW);
  await expect(page.locator(".islands")).toContainText("Oi! Eu sou o Wooglet");
  for (const key of ["PageDown", "End", "ArrowDown"]) await page.keyboard.press(key); // these are not for the screens now
  await page.locator(".islands__chip:focus, .islands:focus").waitFor(SLOW);
  await page.getByRole("button", { name: /3 containers ligados/ }).focus();
  await page.keyboard.press("Enter");
  const card = page.getByRole("dialog", { name: "Rodar este comando?" });
  await expect(card).toBeFocused(SLOW);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape"); // in a hurry: the scene does not close along with the card
  await expect(card).toHaveCount(0);
  await expect(page.locator(".islands__bubble")).toContainText("eles ficam ligados", SLOW);
  await page.waitForTimeout(700);
  await page.keyboard.press("Escape");
  await expect(page.locator(".islands")).toHaveCount(0);
  await expect(win.getByRole("button", { name: "Rodar", exact: true })).toBeFocused();
});

test("the × and the other tabs close it, and it opens again", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 500 }); // narrower, the tabs are a menu
  const islands = await start(page);
  await page.mouse.wheel(0, 600);
  await page.evaluate(() => scrollTo(0, 0)); // whatever scrolls the page under it does not close it
  await page.waitForTimeout(400);
  await expect(islands).toHaveCount(1);
  await page.getByRole("button", { name: "Close: devland.3d" }).click();
  await expect(islands).toHaveCount(0);
  await expect(page.locator(".task--app")).toHaveCount(0);
  const run = page.locator(".win--scene").getByRole("button", { name: "Run", exact: true });
  await expect(run).toBeFocused();
  await expect(page.locator(".screen.is-on")).toHaveAttribute("id", "why-it-exists");
  await run.click();
  await expect(page.locator(".islands.is-on")).toBeVisible(SLOW);
  await page.getByRole("link", { name: "Technical decisions" }).click();
  await expect(islands).toHaveCount(0);
  await expect(page.locator(".screen.is-on")).toContainText("A CPU renderer by default");
});

test("axe: no serious or critical violations before, during and with a card open", async ({ page }) => {
  const check = async (where: string) => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter((v) => ["serious", "critical"].includes(v.impact!)).map((v) => `${where}: ${v.id} ${v.nodes[0].html}`)).toEqual([]);
  };
  await open(page);
  await check("before");
  await page.locator(".win--scene").getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.locator(".islands.is-on")).toBeVisible(SLOW);
  await page.waitForTimeout(400);
  await check("during");
  await page.getByRole("button", { name: /RAM maxed out/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible(SLOW);
  await page.waitForTimeout(700);
  await check("card");
});

test("the home leads to it: the icon and run devland", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pt");
  await expect(page.getByRole("link", { name: "devland.3d" })).toHaveAttribute("href", "/pt/projects/frog-devland#devland-3d");
  const term = page.locator('.screen.is-on [data-win="shell"]');
  await expect(term).toHaveAttribute("data-state", "shown");
  await term.getByRole("textbox").fill("run devland");
  await term.getByRole("textbox").press("Enter");
  await expect(page.locator(".screen.is-on .win--scene")).toHaveAttribute("data-state", "shown");
});

test("the permission is whole in sight on a short screen", async ({ page }) => {
  for (const [width, height] of [[1280, 720], [1366, 768], [1440, 900], [390, 667]] as const) {
    await page.setViewportSize({ width, height });
    const win = await open(page, "/pt/projects/frog-devland#devland-3d");
    await page.waitForTimeout(300);
    await expect(win.locator(".win__body")).not.toHaveAttribute("data-scroll", "more");
    await expect(win.getByRole("button", { name: "Não rodar" })).toBeInViewport({ ratio: 1 });
    await page.goto("about:blank");
  }
});

test("nothing is crooked: the task of the scene, its labels and the buttons of the card", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 500 });
  const islands = await start(page, "/pt/projects/frog-devland#devland-3d", "Rodar");
  const middles = await page.locator(".task:visible, .tray .frog-icon-button").evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).map((r) => r.top + r.height / 2));
  expect(Math.max(...middles) - Math.min(...middles)).toBeLessThan(0.6);
  await islands.getByRole("button", { name: /RAM no talo/ }).click();
  await expect(page.locator(".ask__acts button")).toHaveCount(2, SLOW);
  for (const width of [1100, 320]) {
    await page.setViewportSize({ width, height: 640 });
    const buttons = await page.locator(".ask__acts button").evaluateAll((all) => all.map((e) => ({ w: e.getBoundingClientRect().width, cut: e.scrollWidth > e.clientWidth })));
    expect(buttons.some((b) => b.cut)).toBe(false);
    if (width > 400) expect(Math.abs(buttons[0].w - buttons[1].w)).toBeLessThan(1);
  }
});

test("after a no the story fits the desk: the window scrolls inside, never under the task bar", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  const win = await open(page, "/pt/projects/frog-devland#devland-3d");
  await win.getByRole("button", { name: "Não rodar" }).click();
  await expect(win.locator(".win__body")).toHaveAttribute("data-scroll", "more");
  const bar = (await page.locator(".taskbar").boundingBox())!, box = (await win.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(bar.y);
});

test("on a phone the window of the scene comes to the front", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await page.goto("/projects/frog-devland");
  await page.locator('.switch__item:has-text("frog-devland.png")').click();
  await page.getByRole("link", { name: "See the islands in 3D" }).click();
  await expect(page.locator(".screen.is-on .win--scene").getByRole("button", { name: "Run", exact: true })).toBeVisible();
});

test("without WebGL the windows stay and the story is text", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return /webgl/.test(kind) ? null : get.call(this, kind as "2d", ...(rest as []));
    } as typeof get;
  });
  const win = await open(page);
  await win.getByRole("button", { name: "Run", exact: true }).click();
  await expect(win).toContainText("didn't open in this browser");
  await expect(win).toContainText("npm cache");
  await expect(page.locator(".islands")).toHaveCount(0);
});

test("when the browser takes WebGL away the windows come back, with the story in text", async ({ page }) => {
  const islands = await start(page);
  await islands.locator("canvas").evaluate((c: HTMLCanvasElement) => c.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext());
  await expect(islands).toHaveCount(0, SLOW);
  await expect(page.locator(".screen.is-on .win--scene")).toContainText("didn't open in this browser");
  await expect(page.locator(".screen.is-on")).not.toHaveAttribute("inert", "");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the picture and the four problems are readable", async ({ page }) => {
    await page.goto("/pt/projects/frog-devland");
    const win = page.locator(".win--scene");
    await expect(win.getByRole("img")).toBeVisible();
    for (const text of ["RAM no talo", "3 containers ligados", "Disco cheio", "5 terminais abertos"]) await expect(win.getByText(text)).toBeVisible();
    await expect(win.getByRole("button", { name: "Rodar" })).toHaveCount(0);
  });
});
