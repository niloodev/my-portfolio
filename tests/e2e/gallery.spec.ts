import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const gallery = (page: Page) => page.locator(".win--gallery");
const big = (page: Page) => page.locator(".gal__stage");
const count = (page: Page) => gallery(page).locator(".pager__count");
const ready = async (page: Page, url: string) => {
  await page.goto(url);
  await expect(page.locator(".screen.is-on .win").first()).toHaveAttribute("data-state", "shown");
  await page.waitForTimeout(700);
};
const SLUGS = ["frog-ui", "frog-devland", "vee", "blocari-cms", "magista-rpg"];

test("buttons, small pictures and arrow keys change the print, and it goes around", async ({ page }) => {
  await ready(page, "/projects/vee");
  await expect(count(page)).toHaveText("1 of 6");
  const first = await big(page).getAttribute("href");
  await page.getByRole("button", { name: "Next screenshot" }).click();
  await expect(count(page)).toHaveText("2 of 6");
  expect(await big(page).getAttribute("href")).not.toBe(first);
  await expect(page.locator(".gal__cap.is-on .gal__text")).toContainText("A series page");

  await gallery(page).locator(".gal__thumb").nth(3).click();
  await expect(count(page)).toHaveText("4 of 6");
  await page.keyboard.press("ArrowRight");
  await expect(count(page)).toHaveText("5 of 6");
  await expect(gallery(page).locator(".gal__thumb").nth(4)).toBeFocused();
  await expect(gallery(page).locator('.gal__thumb[aria-current="true"]')).toHaveCount(1);

  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(count(page)).toHaveText("1 of 6");
  await page.getByRole("button", { name: "Previous screenshot" }).click();
  await expect(count(page)).toHaveText("6 of 6");
  // The arrows up and down still belong to the desk.
  await page.keyboard.press("ArrowDown");
  await expect(page.locator(".task").nth(1)).toHaveClass(/is-on/);
});

test("a screen reader hears each change once: the button says the new print, the small picture says its own name", async ({ page }) => {
  await ready(page, "/projects/vee");
  const status = gallery(page).getByRole("status");
  await expect(status).toBeEmpty();
  await page.getByRole("button", { name: "Next screenshot" }).click();
  await expect(status).toHaveText(/^2 of 6\. A series page/);
  await gallery(page).locator(".gal__thumb").nth(1).focus();
  await page.keyboard.press("ArrowRight");
  await expect(status).toBeEmpty();
  await expect(gallery(page).getByRole("link", { name: /^The game library/ })).toBeFocused();
  await expect(gallery(page).getByRole("link", { name: /^Enlarge: vee game library/ })).toHaveCount(1);
});

test("over the desk, the windows behind take no focus; minimized, the arrows do nothing", async ({ page }) => {
  await ready(page, "/projects/vee");
  const hero = page.locator('.screen.is-on [data-win="hero"]');
  await big(page).click();
  await expect(gallery(page)).toHaveClass(/is-max/);
  await expect(hero).toHaveAttribute("inert", "");
  await page.keyboard.press("Escape");
  await expect(hero).not.toHaveAttribute("inert");
  const minimize = gallery(page).locator(".wctl button").first();
  await minimize.click();
  await expect(big(page)).toBeHidden();
  await page.keyboard.press("ArrowRight");
  await minimize.click();
  await expect(count(page)).toHaveText("1 of 6");
});

test("closed and brought back from the shelf, the strip still shows the current print", async ({ page }) => {
  await ready(page, "/projects/frog-devland");
  await page.getByRole("button", { name: "Previous screenshot" }).click();
  await expect(count(page)).toHaveText("11 of 11");
  await gallery(page).getByRole("button", { name: /^Close/ }).click();
  await page.locator(".shelf button").click();
  await expect(count(page)).toHaveText("11 of 11");
  await expect(gallery(page).locator(".gal__thumb").last()).toBeInViewport();
});

test("a phone on its side opens the file, which the fingers can zoom", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await ready(page, "/projects/vee");
  await page.getByRole("button", { name: "Next screenshot" }).click();
  const [file] = await Promise.all([page.waitForEvent("popup"), big(page).click()]);
  expect(file.url()).toMatch(/item\.en\.\d{4}-\d{2}-\d{2}\.webp$/);
  await expect(count(page)).toHaveText("2 of 6");
});

test("the picture opens over the whole desk and Esc brings it back, with the focus in the window", async ({ page }) => {
  await ready(page, "/pt/projects/frog-devland");
  const before = (await big(page).boundingBox())!;
  const win = (await gallery(page).boundingBox())!;
  await big(page).focus();
  await page.keyboard.press("Enter");
  await expect(gallery(page)).toHaveClass(/is-max/);
  await expect.poll(async () => (await big(page).boundingBox())!.height).toBeGreaterThan(before.height);
  // Whole over the desk too: the small pictures and the pager still show under it.
  const cut = () => gallery(page).locator(".win__body").evaluate((b) => b.scrollHeight - b.clientHeight);
  expect(await cut()).toBeLessThanOrEqual(1);
  expect((await big(page).boundingBox())!.height).toBeGreaterThan(400);
  await expect(gallery(page).locator(".gal__thumb").first()).toBeInViewport();
  await page.keyboard.press("ArrowRight");
  await expect(count(page)).toHaveText("2 de 11");
  await expect(gallery(page).locator(":focus")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(gallery(page)).not.toHaveClass(/is-max/);
  await expect(gallery(page).locator(":focus")).toHaveCount(1);
  await expect.poll(async () => Math.abs((await gallery(page).boundingBox())!.width - win.width)).toBeLessThan(2);
  await expect.poll(async () => Math.abs((await big(page).boundingBox())!.height - before.height)).toBeLessThan(2);
});

for (const [width, height] of [[1440, 900], [1280, 720], [1024, 640], [768, 1024], [390, 844], [844, 390]] as const)
  test(`every print fits, whole, at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const slug of SLUGS) {
      await ready(page, `/pt/projects/${slug}`);
      if (width <= 700) await page.locator('.switch__item:has-text("prints/")').click();
      const total = Number((await count(page).textContent())!.split(" ").pop());
      // On a phone the window grows when its tab opens: measure it after that.
      await gallery(page).evaluate((w) => Promise.all(w.getAnimations({ subtree: true }).filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished)));
      const pager = await gallery(page).locator(".pager").boundingBox();
      for (let i = 0; i < total; i++) {
        const at = `${slug} ${i + 1}`;
        const r = await gallery(page).evaluate((w) => {
          const body = w.querySelector(".win__body")!;
          const bar = document.querySelector(".taskbar")!.getBoundingClientRect();
          const img = w.querySelector(".gal__stage img")!;
          return { bottom: w.getBoundingClientRect().bottom, bar: bar.top, hidden: body.scrollHeight - body.clientHeight, fit: getComputedStyle(img).objectFit, wide: w.scrollWidth - w.clientWidth };
        });
        expect(r.bottom, `${at}: over the task bar`).toBeLessThanOrEqual(r.bar);
        expect(r.hidden, `${at}: cut`).toBeLessThanOrEqual(1);
        expect(r.wide, `${at}: wider than the window`).toBeLessThanOrEqual(0);
        expect(r.fit).toBe("contain");
        expect((await gallery(page).locator(".pager").boundingBox())!.y, `${at}: the buttons moved`).toBeCloseTo(pager!.y, 0);
        await gallery(page).getByRole("button", { name: "Próximo print" }).click();
      }
    }
  });

test("each page shows the prints of its language, with the day they were taken", async ({ page }) => {
  await ready(page, "/pt/projects/vee");
  expect(await big(page).getAttribute("href")).toMatch(/\.pt\.\d{4}-\d{2}-\d{2}\.webp$/);
  await expect(gallery(page).locator(".gal__cap.is-on time")).toHaveText("24 de dezembro de 2026");
  await ready(page, "/projects/vee");
  expect(await big(page).getAttribute("href")).toMatch(/\.en\.\d{4}-\d{2}-\d{2}\.webp$/);
  await expect(gallery(page).locator(".gal__cap.is-on time")).toHaveText("December 24, 2026");
});

test("only the first big print is downloaded before anyone asks for another", async ({ page }) => {
  await ready(page, "/projects/magista-rpg");
  const wide = await page.evaluate(() =>
    performance.getEntriesByType("resource").filter((r) => /_next\/image/.test(r.name) && Number(new URL(r.name).searchParams.get("w")) > 256).length,
  );
  expect(wide).toBe(1);
});

test("the lists show the five covers and no logo", async ({ page }) => {
  for (const url of ["/projects", "/"]) {
    await ready(page, url);
    const srcs = await page.locator(".viewer__img--frame").evaluateAll((els) => els.map((e) => decodeURIComponent((e as HTMLImageElement).src)));
    expect(srcs.length, url).toBeGreaterThanOrEqual(3);
    for (const s of srcs) expect(s, url).toMatch(/\/projects\/[a-z-]+\/[a-z-]+(\.en)?\.\d{4}-\d{2}-\d{2}\.webp/);
    if (url === "/projects") expect(srcs).toHaveLength(5);
  }
});

test("Lycaria, that no longer runs, keeps its logo on its own page", async ({ page }) => {
  await ready(page, "/pt/projects/lycaria");
  await expect(page.getByRole("img", { name: "Logo do Lycaria" })).toBeVisible();
  await expect(gallery(page)).toHaveCount(0);
});

for (const [url, width, height] of [["/projects", 1440, 900], ["/pt/projects", 1024, 640], ["/projects", 768, 1024], ["/projects", 844, 390], ["/#open-source", 1440, 900], ["/pt#open-source", 1280, 720]] as const)
  test(`the covers of ${url} stay over the task bar at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await ready(page, url);
    const bar = (await page.locator(".taskbar").boundingBox())!.y;
    const wins = await page.locator(".screen.is-on .win--viewer").evaluateAll((els) => els.filter((e) => e.checkVisibility()).map((e) => e.getBoundingClientRect().bottom));
    expect(wins.length).toBeGreaterThan(0);
    for (const b of wins) expect(b).toBeLessThanOrEqual(bar);
  });

test("the video plays over its print, and stops when asked or with reduced motion", async ({ page }) => {
  const playing = () => gallery(page).locator("video").evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0);
  await ready(page, "/projects/magista-rpg");
  await expect.poll(playing).toBe(true);
  await gallery(page).getByRole("button", { name: "Pause the video" }).click();
  await expect(gallery(page).getByRole("button", { name: "Play the video" })).toBeVisible();
  expect(await playing()).toBe(false);
  await big(page).click();
  await expect(gallery(page)).toHaveClass(/is-max/);
  await page.getByRole("button", { name: "Next screenshot" }).click();
  await expect(gallery(page).locator("video")).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await ready(page, "/projects/magista-rpg");
  await expect(gallery(page).getByRole("button", { name: "Play the video" })).toBeVisible();
  expect(await playing()).toBe(false);
  await gallery(page).getByRole("button", { name: "Play the video" }).click();
  await expect.poll(playing).toBe(true);
});

test("a cover leads to its project, and Tab stops only on the link with text", async ({ page }) => {
  await ready(page, "/pt/projects");
  const cover = page.locator(".win--viewer", { hasText: "magista-rpg" });
  await expect(cover.locator(".viewer__link")).toHaveAttribute("tabindex", "-1");
  await cover.locator("img").click();
  await page.waitForURL("**/pt/projects/magista-rpg");
});

test("a link to a section on a phone does not hide its tabs under the menu bar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page, "/#open-source");
  const top = (await page.locator(".screen.is-on .switch").boundingBox())!.y;
  expect(top).toBeGreaterThanOrEqual((await page.locator(".menubar").boundingBox())!.height);
});

test("axe finds nothing in the gallery, in the window and over the desk", async ({ page }) => {
  await ready(page, "/projects/magista-rpg");
  const run = async () => (await new AxeBuilder({ page }).include(".win--gallery").analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].html}`);
  expect(await run()).toEqual([]);
  await big(page).click();
  await expect(gallery(page)).toHaveClass(/is-max/);
  await page.waitForTimeout(400);
  expect(await run()).toEqual([]);
});

test.describe("without JS", () => {
  test.use({ javaScriptEnabled: false });
  test("the cover and every small picture are links to their images", async ({ page, request }) => {
    await page.goto("/projects/frog-ui");
    await expect(page.locator(".gal__stage img")).toBeVisible();
    const hrefs = await page.locator(".gal__thumb").evaluateAll((els) => els.map((e) => e.getAttribute("href")!));
    expect(hrefs).toHaveLength(8);
    await expect(page.locator(".gal__name").nth(7)).toBeVisible();
    for (const h of hrefs) expect((await request.get(h)).headers()["content-type"], h).toBe("image/webp");
    await expect(page.locator(".gal__thumb").first()).toBeVisible();
  });
});
