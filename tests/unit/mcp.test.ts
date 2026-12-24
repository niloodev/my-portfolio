import { afterEach, describe, expect, it, vi } from "vitest";
import { DELETE, GET, OPTIONS, POST } from "@/app/mcp/route";
import { content, listing } from "@/lib/content";
import { LIMITS, TOOLS, toSlug } from "@/lib/mcp/tools";

const URL_ = "https://www.niloo.dev/mcp";
const post = (body: unknown, headers: Record<string, string> = {}) =>
  POST(
    new Request(URL_, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
const rpc = async (method: string, params: unknown = {}) => (await post({ jsonrpc: "2.0", id: 1, method, params })).json();
const call = async (name: string, args: Record<string, unknown> = {}) => {
  const { result } = await rpc("tools/call", { name, arguments: args });
  return { text: result.content[0].text as string, isError: !!result.isError };
};

afterEach(() => vi.restoreAllMocks());

describe("the protocol", () => {
  it("initializes without a session and says who the server is", async () => {
    const res = await post({
      jsonrpc: "2.0", id: 1, method: "initialize",
      params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } },
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(res.headers.get("mcp-session-id")).toBeNull();
    const { result } = await res.json();
    expect(result.serverInfo.name).toBe("niloo.dev");
    expect(result.instructions).toBe(content.mcp.instructions);
  });
  it("lists every tool as read-only, each with its text from the copy", async () => {
    const { result } = await rpc("tools/list");
    const names = result.tools.map((t: { name: string }) => t.name);
    expect(names).toEqual(TOOLS.map((t) => t.name));
    expect(names.sort()).toEqual(Object.keys(content.mcp.tools).sort());
    for (const t of result.tools) {
      expect(t.annotations.readOnlyHint, t.name).toBe(true);
      expect(t.description, t.name).toBeTruthy();
    }
  });
  it("answers browsers from any origin, preflight included", async () => {
    expect(OPTIONS().status).toBe(204);
    for (const res of [OPTIONS(), await post({ jsonrpc: "2.0", id: 1, method: "ping" }, { Origin: "https://example.com" })])
      expect(res.headers.get("access-control-allow-origin")).toBe("*");
  });
  it("sends people to the page and refuses streams and sessions", () => {
    const page = GET(new Request(URL_, { headers: { Accept: "text/html" } }));
    expect(page.status).toBe(307);
    expect(page.headers.get("location")).toBe("/projects/niloo-mcp");
    expect(GET(new Request(URL_, { headers: { Accept: "text/event-stream" } })).status).toBe(405);
    expect(DELETE().status).toBe(405);
  });
  it("refuses a body over the limit and one that is not JSON", async () => {
    expect((await post({ jsonrpc: "2.0", id: 1, method: "ping", params: { x: "a".repeat(70_000) } })).status).toBe(413);
    expect((await post("{nope")).status).toBe(400);
  });
});

describe("the tools", () => {
  it.each(["en", "pt"] as const)("whoami and the lists in %s", async (lang) => {
    const who = await call("whoami", { lang });
    expect(who.text).toContain("Ezequiel Nilo (niloodev)");
    expect(who.text).toContain("niloodev@gmail.com");
    for (const kind of ["work", "projects"] as const) {
      const { text } = await call(`list_${kind}`, { lang });
      const items = listing(lang, kind);
      expect(text.split("\n")).toHaveLength(items.length);
      for (const x of items) expect(text).toContain(`https://www.niloo.dev${x.slug})`);
    }
  });
  it("get_page returns every page it lists, with absolute links and the canonical", async () => {
    for (const slug of Object.keys(content.pages)) {
      const { text, isError } = await call("get_page", { slug });
      expect(isError, slug).toBe(false);
      expect(text, slug).toContain(`${content.mcp[content.pages[slug].lang].canonical}: https://www.niloo.dev${slug === "/" ? "" : slug}\n`);
      expect(text, slug).not.toMatch(/\]\(\//);
    }
  });
  it("get_page takes the ways people write a path, and lang picks the mirror", async () => {
    for (const raw of ["work/okn-news-portals", "/work/okn-news-portals/", "https://www.niloo.dev/work/okn-news-portals#result", "/work/okn-news-portals.md"])
      expect(toSlug(raw)).toBe("/work/okn-news-portals");
    for (const raw of ["/", "", "https://niloo.dev", "/index.md"]) expect(toSlug(raw)).toBe("/");
    expect((await call("get_page", { slug: "/about", lang: "pt" })).text).toContain("URL canônica: https://www.niloo.dev/pt/about");
    expect((await call("get_page", { slug: "/pt/about", lang: "en" })).text).toContain("Canonical: https://www.niloo.dev/about");
  });
  it("get_page only knows the pages of the site", async () => {
    for (const slug of ["/nope", "__proto__", "constructor", "/../../etc/passwd", "https://example.com/about"]) {
      const { text, isError } = await call("get_page", { slug });
      expect(isError, slug).toBe(true);
      expect(text).toBe(content.mcp.en.noPage);
    }
  });
  it("search ranks the page about the subject first, without accents or case, in one language", async () => {
    expect((await call("search", { query: "micro-frontend RTK Query" })).text.split("\n")[0]).toContain("/work/alelo-pede-pronto-micro-frontend");
    const pt = (await call("search", { query: "APROVACAO humana agente vendas Slack", lang: "pt" })).text;
    expect(pt.split("\n")[0]).toContain("/pt/work/onofre-ai-sales-agent");
    expect(pt).not.toMatch(/niloo\.dev\/(work|projects|about)/);
    expect((await call("search", { query: "zzzxqy" })).text).toBe(content.mcp.en.noResults);
    expect((await call("search", { query: "?!" })).text).toBe(content.mcp.en.noResults);
  });
  it("draft_contact_message sends nothing: a draft, a mailto and the notice", async () => {
    const net = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("no network"));
    const { text } = await call("draft_contact_message", { subject: "Hi\r\nBcc: x@y.z", message: "Olá & tudo bem?\nAna" });
    expect(net).not.toHaveBeenCalled();
    expect(text.startsWith(content.mcp.en.notSent)).toBe(true);
    const mailto = new URL(text.match(/mailto:\S+/)![0]);
    expect(mailto.pathname).toBe("niloodev@gmail.com");
    expect([...mailto.searchParams.keys()]).toEqual(["subject", "body"]);
    expect(mailto.searchParams.get("subject")).toBe("Hi Bcc: x@y.z");
    expect(mailto.searchParams.get("body")).toBe("Olá & tudo bem?\nAna");
  });
  it("refuses input over the limits, without a stack trace", async () => {
    const cases: [string, Record<string, unknown>][] = [
      ["search", { query: "a".repeat(LIMITS.query + 1) }],
      ["search", { query: "  " }],
      ["search", { query: "x", lang: "fr" }],
      ["get_page", { slug: "a".repeat(LIMITS.slug + 1) }],
      ["draft_contact_message", { subject: "x", message: "a".repeat(LIMITS.message + 1) }],
      ["draft_contact_message", { subject: "x" }],
    ];
    for (const [name, args] of cases) {
      const { text, isError } = await call(name, args);
      expect(isError, name).toBe(true);
      expect(text).not.toMatch(/\bat .*\.(ts|js):\d+/);
    }
  });
});
