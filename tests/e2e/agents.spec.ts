import { expect, test } from "@playwright/test";

// What agents and terminals get from the running site: the MCP server, and the pages as text for curl.
const CURL = { "User-Agent": "curl/8.5.0" };

test("the MCP server lists its tools over HTTP and sends a browser to its page", async ({ request, page }) => {
  const res = await request.post("/mcp", {
    headers: { Accept: "application/json, text/event-stream" },
    data: { jsonrpc: "2.0", id: 1, method: "tools/list" },
  });
  expect(res.status()).toBe(200);
  expect((await res.json()).result.tools).toHaveLength(6);
  await page.goto("/mcp");
  await expect(page).toHaveURL(/\/projects\/niloo-mcp/);
});

test("curl gets text for a terminal at the page's own address, browsers get HTML", async ({ request }) => {
  for (const path of ["/", "/pt", "/about", "/pt/work", "/projects/vee", "/pt/work/onofre-ai-sales-agent"]) {
    const text = await request.get(path, { headers: CURL });
    expect(text.headers()["content-type"], path).toContain("text/plain");
    expect(text.headers()["x-robots-tag"], path).toContain("noindex");
    expect(await text.text(), path).toContain("╭─");
    expect((await request.get(path)).headers()["content-type"], path).toContain("text/html");
  }
});

test("curl still gets the files that are not pages", async ({ request }) => {
  for (const [path, type] of [["/about.md", "text/markdown"], ["/sitemap.xml", "xml"], ["/llms.txt", "text/plain"], ["/og/en/home.png", "image/png"]]) {
    const res = await request.get(path, { headers: CURL });
    expect(res.headers()["content-type"], path).toContain(type);
    expect((await res.body()).toString("latin1"), path).not.toContain("\x1b[");
  }
});

test("the terminal shows how to connect an agent and how to use curl", async ({ page }) => {
  await page.goto("/pt");
  const term = page.locator('.screen.is-on [data-win="shell"]');
  await expect(term).toHaveAttribute("data-state", "shown");
  const input = term.getByRole("textbox");
  await input.fill("mcp");
  await input.press("Enter");
  await expect(term).toContainText("claude mcp add --transport http niloo https://www.niloo.dev/mcp");
  await input.fill("curl");
  await input.press("Enter");
  await expect(term).toContainText("curl -L niloo.dev/pt");
});
