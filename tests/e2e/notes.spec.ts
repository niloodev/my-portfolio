// The blog, on the build with sample posts (npm run build:fixtures).
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ready = async (page: Page, url: string) => {
  await page.goto(url);
  await expect(page.locator(".screen.is-on .win.is-front").first()).toHaveAttribute("data-state", "shown");
  await page.waitForTimeout(700);
};
const POST = "/notes/sample-full";
const body = (page: Page) => page.locator('[data-win="post"] .win__body');
const scrolled = (page: Page) => body(page).evaluate((b) => b.scrollTop);
const task = (page: Page) => page.locator(".task.is-on");
const here = (page: Page) => page.locator(".contents a[aria-current]");
const errorsOf = (page: Page) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && !/_vercel\/|status of 404/.test(m.text()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
};
const axe = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).include(".screen.is-on").include(".menubar").include(".taskbar").analyze();
  return violations.filter((v) => ["serious", "critical"].includes(v.impact || "")).map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 4).join(" | ")}`);
};

test.describe("the timeline", () => {
  test("shows the posts in order, each with its day and its number", async ({ page }) => {
    const errors = errorsOf(page);
    await ready(page, "/notes");
    const posts = page.locator(".screen.is-on .post");
    await expect(posts).toHaveCount(12);
    expect(await posts.locator(".post__n").allTextContents()).toEqual(Array.from({ length: 12 }, (_, i) => `#${30 - i}`));
    const days = await posts.locator("time").evaluateAll((ts) => ts.map((t) => (t as HTMLTimeElement).dateTime));
    expect(days).toEqual([...days].sort().reverse());
    expect(errors).toEqual([]);
  });

  test("the filter makes a timeline of one kind, from its newest post, and keeps the focus", async ({ page }) => {
    await ready(page, "/notes#page-3");
    await expect(task(page)).toHaveText("Aug 2026");
    await page.locator(".screen.is-on").getByRole("button", { name: /^Articles/ }).click();
    await expect(page.locator(".task")).toHaveCount(1);
    await expect(page.locator(".screen.is-on .post")).toHaveCount(4);
    expect(await page.locator(".post__n").allTextContents()).toHaveLength(4);
    const button = page.locator(".screen.is-on").getByRole("button", { name: /^Articles/ });
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await page.locator(".screen.is-on").getByRole("button", { name: /^All/ }).click();
    await expect(page.locator(".task")).toHaveCount(3);
    await expect(page.locator(".screen.is-on .post").first()).toContainText("#30");
  });

  test("a link to a note opens its screen with the note in view", async ({ page }) => {
    await ready(page, "/notes#sample-note-13");
    await expect(page.locator(".screen.is-on #sample-note-13")).toBeInViewport({ ratio: 0.9 });
    await expect(page.locator(".task").nth(1)).toHaveClass(/is-on/);
  });

  test("the day of a note is its address", async ({ page }) => {
    await ready(page, "/notes");
    await page.locator("#sample-note-3 .post__when a").click();
    await expect(page).toHaveURL(/\/notes#sample-note-3$/);
    await expect(page.locator("#sample-note-3")).toBeInViewport({ ratio: 0.9 });
  });

  test("the whole card of an article opens it, and the menu says where we are", async ({ page }) => {
    await ready(page, "/pt/notes");
    await expect(page.locator(".menu.is-on")).toHaveText("Notas");
    await page.locator(".screen.is-on .post__card--article").first().click({ position: { x: 40, y: 60 } });
    await expect(page).toHaveURL(/\/pt\/notes\/sample-full$/);
    await expect(page.locator(".crumbs")).toContainText("notes");
  });

  test("the other language opens the same screen", async ({ page }) => {
    await ready(page, "/notes#page-2");
    await expect(page.locator("a.lang")).toHaveAttribute("href", "/pt/notes#page-2");
  });

  test("the pond draws, answers a tap and stops when its window is minimized", async ({ page }) => {
    await ready(page, "/notes");
    const canvas = page.locator(".screen.is-on canvas");
    const picture = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const before = await picture();
    const box = (await canvas.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.8);
    await expect.poll(picture).not.toBe(before);
    await page.locator('.screen.is-on [data-win="page-1-pond"]').getByRole("button", { name: /^Minimize/ }).click();
    await page.waitForTimeout(400);
    const still = await picture();
    await page.waitForTimeout(500);
    expect(await picture()).toBe(still);
  });

  test("a tap on the eyes sends them under, and they come up somewhere else, over and over", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await ready(page, "/notes");
    const canvas = page.locator(".screen.is-on canvas");
    // The eyes are the only thing in the pure green of the tokens on this pond.
    const eyes = () =>
      canvas.evaluate((c: HTMLCanvasElement) => {
        const { data } = c.getContext("2d")!.getImageData(0, 0, c.width, c.height);
        const at = [];
        for (let i = 0; i < data.length; i += 4) if (data[i] === 0x4e && data[i + 1] === 0xe9 && data[i + 2] === 0x8a) at.push([(i / 4) % c.width, Math.floor(i / 4 / c.width)]);
        return at.length > 8 ? [Math.min(...at.map((p) => p[0])), Math.min(...at.map((p) => p[1]))] : null;
      });
    const seen = new Set<string>();
    for (let dive = 0; dive < 4; dive++) {
      await expect.poll(eyes).not.toBeNull();
      const [x, y] = (await eyes())!;
      seen.add(`${x},${y}`);
      const box = (await canvas.boundingBox())!;
      await page.mouse.click(box.x + (x + 6) * 4, box.y + (y + 2) * 4);
      await expect.poll(eyes).toBeNull();
    }
    expect(seen.size).toBeGreaterThan(2);
  });
});

test.describe("reading an article", () => {
  test("the contents, the task bar and the address follow the text", async ({ page }) => {
    const errors = errorsOf(page);
    await ready(page, POST);
    await expect(here(page)).toContainText("Where the text begins");
    await page.locator(".contents a").nth(2).click();
    await expect(here(page)).toContainText("One quote that stands out");
    await expect(task(page)).toContainText("One quote");
    await expect(page).toHaveURL(/#one-quote-that-stands-out$/);
    await expect(page.locator("#one-quote-that-stands-out-h")).toBeInViewport();
    await expect(page.locator("a.lang")).toHaveAttribute("href", "/pt/notes/sample-full#uma-frase-que-se-destaca");
    await page.locator(".task").nth(3).click();
    await expect(page.locator("#code-that-can-be-copied-h")).toBeFocused();
    expect(errors).toEqual([]);
  });

  test("the wheel moves the text from anywhere on the desk", async ({ page }) => {
    await ready(page, POST);
    for (const x of [700, 160, 1270]) {
      const at = await scrolled(page);
      await page.mouse.move(x, 780);
      await page.mouse.wheel(0, 300);
      await expect.poll(() => scrolled(page), { message: `at x ${x}` }).toBeGreaterThan(at + 200);
    }
  });

  test("the keyboard reads it from end to end, and the task bar offers the next one", async ({ page }) => {
    await ready(page, POST);
    await page.keyboard.press("PageDown");
    await expect.poll(() => scrolled(page)).toBeGreaterThan(300);
    await page.keyboard.press("End");
    await expect(here(page)).toContainText("How the sample ends");
    await expect(page.locator(".contents__left")).toHaveText("1 min left");
    await expect(page.locator(".tray__next")).toHaveAttribute("href", "/notes/sample-short");
    await page.keyboard.press("Home");
    await expect.poll(() => scrolled(page)).toBe(0);
    await expect(here(page)).toContainText("Where the text begins");
  });

  test("a link to a section opens there", async ({ page }) => {
    await ready(page, `${POST}#code-that-can-be-copied`);
    await expect(page.locator("#code-that-can-be-copied-h")).toBeInViewport();
    await expect(here(page)).toContainText("Code that can be copied");
  });

  test("a figure opens over the desk, walks to the next one, and Esc gives the desk and the focus back", async ({ page }) => {
    await ready(page, POST);
    const first = page.locator(".fig a").first();
    await first.scrollIntoViewIfNeeded();
    await first.click();
    const big = page.locator('[data-win="figures"]');
    await expect(big).toHaveClass(/is-max/);
    await expect(big.locator("figcaption")).toHaveText("The first figure, with its caption. Sample data.");
    await expect(page.locator(".figbig__stage")).toBeFocused();
    await expect(page.locator('[data-win="post"]')).toHaveAttribute("inert", "");
    await page.keyboard.press("ArrowRight");
    await expect(big.locator("figcaption")).toHaveText("The second figure. Sample data.");
    await page.keyboard.press("Escape");
    await expect(big).not.toHaveClass(/is-max/);
    await expect(first).toBeFocused();
  });

  test("the code is copied as it was written", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await ready(page, POST);
    await page.locator(".code").getByRole("button").click();
    await expect(page.locator(".code [role=status]")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('if (answer !== "yes") return refuse(plan);');
  });

  test("the article comes back from the shelf when one of its sections is asked for", async ({ page }) => {
    await ready(page, POST);
    await page.locator('[data-win="post"]').getByRole("button", { name: /^Close/ }).click();
    await expect(page.locator('[data-win="post"]')).toHaveCount(0);
    await page.locator(".task").nth(3).click();
    await expect(page.locator("#code-that-can-be-copied-h")).toBeInViewport();
  });

  test("the size of the window never leaves a sideways scroll or a window out of the desk", async ({ page }) => {
    for (const [width, height] of [[1440, 900], [1280, 720], [1200, 700], [1024, 768], [820, 1100], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      await ready(page, POST);
      expect(await body(page).evaluate((b) => b.scrollWidth - b.clientWidth), `${width}x${height}`).toBeLessThanOrEqual(0);
      const floor = height - 48;
      for (const w of await page.locator(".screen.is-on .win:visible").all()) {
        const box = (await w.boundingBox())!;
        expect(box.y + box.height, `${width}x${height} ${await w.getAttribute("data-win")}`).toBeLessThanOrEqual(floor);
        expect(box.height).toBeGreaterThan(90);
      }
    }
  });
});

test("the cover of an article is drawn at a whole scale, from the file as it is", async ({ page }) => {
  for (const [width, height] of [[1440, 900], [1920, 1080], [820, 1100], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await ready(page, POST);
    const img = page.locator(".read__cover img");
    const { shown, room, natural, src } = await img.evaluate((i: HTMLImageElement) => ({ shown: i.clientWidth, room: i.parentElement!.clientWidth, natural: i.naturalWidth, src: i.currentSrc }));
    expect(natural).toBe(1200);
    expect(src).not.toContain("/_next/image");
    expect(shown % 300, `${shown} px at ${width}`).toBe(0); // 300 pixels of art
    expect(shown).toBeGreaterThanOrEqual(room);
  }
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("the timeline comes first, with the day and the number in every post", async ({ page }) => {
    await ready(page, "/pt/notes");
    await expect(page.locator(".screen.is-on .win.is-front")).toHaveAttribute("data-win", "page-1-log");
    const post = page.locator(".screen.is-on .post").nth(2);
    await post.scrollIntoViewIfNeeded();
    await expect(post.locator("time")).toBeVisible();
    await expect(post.locator(".post__n")).toBeVisible();
    await page.getByRole("button", { name: "lagoa.exe" }).click();
    await expect(page.locator("h1")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
  test("an article is on screen at once, and the contents go back to it", async ({ page }) => {
    await ready(page, POST);
    await expect(page.locator(".screen.is-on .win.is-front")).toHaveAttribute("data-win", "post");
    await expect(page.locator(".switch__item")).toHaveText(["sample-full.md", "contents.txt", "figures/", "next.md"]);
    await page.getByRole("button", { name: "contents.txt" }).click();
    await page.locator(".contents a").nth(3).click();
    await expect(page.locator(".screen.is-on .win.is-front")).toHaveAttribute("data-win", "post");
    await expect(page.locator("#code-that-can-be-copied-h")).toBeInViewport();
    expect(await body(page).evaluate((b) => b.scrollWidth - b.clientWidth)).toBeLessThanOrEqual(0);
    expect(await axe(page)).toEqual([]);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("the pond is one still picture, and a section is reached at once", async ({ page }) => {
    await ready(page, POST);
    const picture = () => page.locator(".win--pond-small canvas").evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const before = await picture();
    await page.waitForTimeout(600);
    expect(await picture()).toBe(before);
    await page.locator(".contents a").nth(4).click();
    await expect(page.locator("#how-the-sample-ends-h")).toBeInViewport({ timeout: 300 });
    expect(await picture()).not.toBe(before); // the eyes are beside the lily pad of this section
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const width of [390, 1440])
    test(`every post and the whole article can be read, at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/notes");
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator(".post")).toHaveCount(30);
      await expect(page.locator(".post").last()).toBeVisible();
      await page.goto(POST);
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator("#how-the-sample-ends")).toBeVisible();
      await expect(page.locator(".fig img").first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(2500);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
});

for (const url of ["/notes", "/pt/notes#page-2", POST, "/pt/notes/sample-long"])
  test(`axe: no serious or critical violations on ${url}`, async ({ page }) => {
    await ready(page, url);
    expect(await axe(page)).toEqual([]);
    const { violations } = await new AxeBuilder({ page }).withRules(["heading-order", "label-content-name-mismatch"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  });

test("the terminal of the home lists the articles and opens the blog", async ({ page }) => {
  await ready(page, "/");
  const term = page.locator('.screen.is-on [data-win="shell"]');
  const input = term.getByRole("textbox");
  await input.fill("ls notes");
  await input.press("Enter");
  await expect(term).toContainText("2026-12-22 sample-full");
  await input.fill("open notes");
  await input.press("Enter");
  await expect(page).toHaveURL(/\/notes$/);
});

test("feeds, Markdown, terminal and social image of the blog", async ({ request }) => {
  const feed = await request.get("/pt/notes/feed.xml");
  expect(feed.headers()["content-type"]).toContain("application/atom+xml");
  expect((await request.get(`${POST}.md`)).headers()["content-type"]).toContain("text/markdown");
  const text = await (await request.get("/notes", { headers: { "User-Agent": "curl/8.5.0" } })).text();
  expect(text.replace(/\x1b\[[\d;]*m/g, "")).toMatch(/#30 \[\d+\] · 2026-12-28/);
  const image = await request.get("/og/en/notes/sample-full.png");
  expect(image.headers()["content-type"]).toContain("image/png");
  expect((await request.get("/notes/no-such-article")).status()).toBe(404);
});
