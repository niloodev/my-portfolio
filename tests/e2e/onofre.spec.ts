import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// onofre.exe: the visitor approves or rejects the agent's proposal, in the case of the real app.
const open = async (page: Page, url = "/work/onofre-ai-sales-agent#what-i-did") => {
  await page.goto(url);
  // Settled: while the windows power on, their buttons are still clipped and cannot be clicked.
  const win = page.locator(".screen.is-on[data-settled] .win--sim[data-state=shown]");
  await expect(win).toBeVisible();
  await page.waitForTimeout(700);
  return win;
};

test("approve: nothing runs before the click, the worker acts once, a second click is refused", async ({ page }) => {
  const win = await open(page);
  await win.getByRole("button", { name: "Run", exact: true }).click();
  const approve = win.getByRole("button", { name: "Approve" });
  await expect(approve).toBeVisible();
  await expect(win.getByRole("log")).toContainText("Nothing ran");
  await expect(win.getByRole("log")).not.toContainText("worker");
  await approve.click();
  await approve.click();
  await expect(win.getByRole("log")).toContainText("already recorded");
  await expect(win.locator('[aria-current="step"]')).toHaveText("done");
  await expect(win.getByText(/posted the summary/)).toHaveCount(1);
});

test("reject: nothing runs, and it can run again", async ({ page }) => {
  const win = await open(page, "/pt/work/onofre-ai-sales-agent#o-que-eu-fiz");
  await win.getByRole("button", { name: "Rodar", exact: true }).click();
  await win.getByRole("button", { name: "Rejeitar" }).click();
  await expect(win.locator('[aria-current="step"]')).toHaveText("rejeitada");
  await expect(win.getByRole("log")).not.toContainText("worker");
  await win.getByRole("button", { name: "Rodar de novo" }).click();
  await expect(win.getByRole("button", { name: "Aprovar" })).toBeVisible();
});

test("the keyboard alone: focus goes from Run to Approve and stays there", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const win = await open(page);
  await win.getByRole("button", { name: "Run", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(win.getByRole("button", { name: "Approve" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(win.locator('[aria-current="step"]')).toHaveText("done");
  await expect(win.getByRole("button", { name: "Approve" })).toBeFocused();
});

test("axe: no serious or critical violations with a proposal waiting", async ({ page }) => {
  const win = await open(page);
  await win.getByRole("button", { name: "Run", exact: true }).click();
  await expect(win.getByRole("button", { name: "Approve" })).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include(".win--sim").analyze();
  expect(violations.filter((v) => ["serious", "critical"].includes(v.impact!)).map((v) => v.id)).toEqual([]);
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
  test("the script and both endings are readable", async ({ page }) => {
    await page.goto("/work/onofre-ai-sales-agent");
    const win = page.locator(".win--sim");
    await expect(win.getByText(/posted the summary/)).toBeVisible();
    await expect(win.getByText(/decision stays in the history/)).toBeVisible();
    await expect(win.getByRole("button", { name: "Approve" })).toHaveCount(0);
  });
});
