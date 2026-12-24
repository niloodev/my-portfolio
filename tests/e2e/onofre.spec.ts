import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// onofre.exe: the visitor is the agent. It reads and proposes; a person decides and a worker posts, out of its reach.
test.setTimeout(60_000);
const SLOW = { timeout: 15_000 };
const EN = "/work/onofre-ai-sales-agent#what-i-did", PT = "/pt/work/onofre-ai-sales-agent#o-que-eu-fiz";

const start = async (page: Page, url = EN) => {
  await page.goto(url);
  // Settled: while the windows power on, their buttons are still clipped and cannot be clicked.
  await expect(page.locator(".screen.is-on[data-settled]")).toBeVisible();
  const tab = page.locator(".screen.is-on .switch__item", { hasText: "onofre.exe" });
  if (await tab.isVisible()) await tab.click(); // a phone shows one window at a time
  await page.waitForTimeout(700);
  await page.locator(".screen.is-on .win--sim .sim__open button").click();
  const app = page.locator(".xray.is-on");
  await expect(app).toBeVisible();
  return app;
};
/** Writes the name of a tool, as soon as the agent can write. */
const write = async (page: Page, tool: string) => {
  await page.locator(`.tool--${tool}:not([aria-disabled])`).click(SLOW);
  await expect(page.locator(`.tool--${tool}`)).toHaveAttribute("aria-disabled", "true");
};
const node = (page: Page, name: string) => page.locator(`.xray [data-node="${name}"]`);
const axe = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).include(".xray").analyze();
  expect(violations.filter((v) => ["serious", "critical"].includes(v.impact!)).map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
};

test("the whole story: nothing is posted before a person decides, and the end opens the result", async ({ page }) => {
  const app = await start(page);
  await app.getByRole("button", { name: "Read the message" }).click();
  await write(page, "notes");
  await expect(node(page, "code")).toContainText("read_notes");
  await expect(app.locator(".head")).toContainText("printer is back", SLOW);
  await write(page, "rules");
  await expect(app.getByRole("status")).toContainText("enough to propose", SLOW);
  await axe(page);
  await write(page, "propose");
  await expect(node(page, "person")).toContainText("reading your proposal", SLOW);
  await expect(node(page, "channel")).toContainText("empty");
  await expect(node(page, "worker")).toContainText("sleeping");
  await expect(node(page, "channel")).toContainText("next Friday is a holiday", SLOW);
  await expect(node(page, "db")).toContainText("#17 done");
  await axe(page);
  await app.getByRole("button", { name: "See the result of the case" }).click();
  await expect(page.locator(".xray")).toHaveCount(0);
  await expect(page.locator(".screen.is-on")).toHaveAttribute("id", "result");
});

test("in Portuguese: there is no tool that posts, and a person refuses what should not be there", async ({ page }) => {
  const app = await start(page, PT);
  await app.getByRole("button", { name: "Ler a mensagem" }).click();
  await write(page, "post");
  await expect(app.locator(".head")).toContainText("essa ferramenta não existe", SLOW);
  for (const tool of ["menu", "notes", "rules", "propose"]) await write(page, tool);
  await expect(node(page, "db")).toContainText("#17 rejeitada", SLOW);
  await expect(node(page, "channel")).toContainText("vazio");
  await write(page, "propose");
  await expect(node(page, "db")).toContainText("#18 concluída", SLOW);
  await expect(node(page, "channel")).not.toContainText("feijoada");
  await app.getByRole("button", { name: "Começar de novo" }).click();
  await expect(app.getByRole("button", { name: "Ler a mensagem" })).toBeVisible();
});

test("the keyboard alone, without motion: the focus is never lost, and Esc gives it back", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const app = await start(page);
  await page.keyboard.press("Tab"); // what is in the head can be scrolled
  await page.keyboard.press("Tab");
  await expect(app.getByRole("button", { name: "Read the message" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(node(page, "me")).toBeFocused(SLOW);
  await page.keyboard.press("Tab");
  await expect(app.locator(".head")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".tool--notes")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(app.locator(".head")).toContainText("printer is back", SLOW);
  await expect(page.locator(".tool--notes")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  const top = () => app.locator(".head").evaluate((e) => e.scrollTop);
  await app.locator(".head").evaluate((e) => ((e.style.maxHeight = "80px"), (e.scrollTop = 0)));
  await page.keyboard.press("ArrowDown");
  await expect.poll(top).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(page.locator(".xray")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Be Onofre" })).toBeFocused();
});

test("the × and the other tabs close it", async ({ page }) => {
  await start(page);
  await page.locator(".task__close").click();
  await expect(page.locator(".xray")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Be Onofre" })).toBeFocused();
  await page.waitForTimeout(700); // the windows are powering on
  await page.getByRole("button", { name: "Be Onofre" }).click();
  await expect(page.locator(".xray.is-on")).toBeVisible();
  await page.locator(".tasks a.task").last().click();
  await expect(page.locator(".xray")).toHaveCount(0);
  await expect(page.locator(".screen.is-on")).toHaveAttribute("id", "result");
});

for (const [width, height] of [[1440, 900], [1280, 720], [1024, 640], [768, 1024], [390, 844], [360, 640], [844, 390]])
  test(`everything fits or scrolls at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const app = await start(page, PT);
    await app.getByRole("button", { name: "Ler a mensagem" }).click();
    await expect(page.locator(".tool--notes:not([aria-disabled])")).toBeVisible(SLOW);
    const wrong = await app.evaluate((el) => {
      const box = (e: Element) => e.getBoundingClientRect();
      const boxes = [...el.querySelectorAll(".xray__top, [data-node]")].map((e) => ({ name: e.getAttribute("data-node") ?? "top", r: box(e) }));
      const found: string[] = [];
      for (const { name, r } of boxes) if (r.left < box(el).left || r.right > box(el).right + 1) found.push(`${name} is cut`);
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
        if (a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 1 && b.r.top < a.r.bottom - 1) found.push(`${a.name} is over ${b.name}`);
      }));
      const me = box(el.querySelector('[data-node="me"]')!);
      el.querySelectorAll(".tool").forEach((t) => {
        if (box(t).bottom > me.bottom || box(t).height < 36 || t.scrollHeight > t.clientHeight + 1) found.push(`${t.className} is cut`);
      });
      const head = box(el.querySelector(".head")!);
      if (head.height < 60) found.push(`the head has ${head.height}px`);
      return found;
    });
    expect(wrong).toEqual([]);
    await write(page, "post");
  });

test("a press on a scrolled window that is not in front counts at once", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(PT);
  await expect(page.locator(".screen.is-on[data-settled] .win--sim")).toBeVisible();
  await page.waitForTimeout(700);
  const button = page.locator(".win--sim .sim__open button");
  await page.locator(".win--sim .win__body").evaluate((e) => (e.scrollTop = e.scrollHeight));
  const { x, y, width, height } = (await button.boundingBox())!;
  await page.mouse.click(x + width / 2, y + height / 2);
  await expect(page.locator(".xray.is-on")).toBeVisible();
});

test("the terminal opens it with run onofre", async ({ page }) => {
  await page.goto("/pt");
  const term = page.locator('.screen.is-on [data-win="shell"]');
  await expect(term).toHaveAttribute("data-state", "shown");
  await term.getByRole("textbox").fill("run onofre");
  await term.getByRole("textbox").press("Enter");
  await expect(page.locator(".screen.is-on .win--sim")).toHaveAttribute("data-state", "shown");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the story and both endings are readable", async ({ page }) => {
    await page.goto("/work/onofre-ai-sales-agent");
    const win = page.locator(".win--sim");
    await expect(win.getByText(/5:58 pm, posted/)).toBeVisible();
    await expect(win.getByText(/Refused, and nothing was posted/)).toBeVisible();
    await expect(win.getByRole("button", { name: "Be Onofre" })).toHaveCount(0);
  });
});
