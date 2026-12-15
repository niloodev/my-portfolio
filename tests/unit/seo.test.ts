import { describe, expect, it } from "vitest";
import { content, getPage, listing } from "@/lib/content";
import { alternates, jsonLd, pageKind, ldScript, mdPath, metadataFor, ogImagePath } from "@/lib/seo";

const pages = Object.values(content.pages);
type Node = Record<string, unknown> & { "@type": string };
const graphOf = (slug: string) => (jsonLd(getPage(slug))["@graph"] as Node[]);

describe("alternates", () => {
  it("canonical is the page's own URL and x-default is the EN page", () => {
    expect(alternates(getPage("/pt/work/okn-news-portals"))).toEqual({
      canonical: "https://www.niloo.dev/pt/work/okn-news-portals",
      languages: {
        en: "https://www.niloo.dev/work/okn-news-portals",
        "pt-BR": "https://www.niloo.dev/pt/work/okn-news-portals",
        "x-default": "https://www.niloo.dev/work/okn-news-portals",
      },
    });
  });
  it("the home has no trailing slash", () => {
    expect(alternates(getPage("/")).canonical).toBe("https://www.niloo.dev");
    expect(alternates(getPage("/pt")).languages["pt-BR"]).toBe("https://www.niloo.dev/pt");
  });
  it("every page has a mirror in the other language", () => {
    for (const p of pages) {
      const { languages } = alternates(p);
      const mirror = p.lang === "pt" ? languages.en : languages["pt-BR"];
      expect(content.pages[mirror.replace("https://www.niloo.dev", "") || "/"], p.slug).toBeDefined();
    }
  });
});

describe("metadata", () => {
  it("uses the copy's title as is, with the OG image of the page and language", () => {
    const m = metadataFor(getPage("/pt/about"));
    expect(m.title).toEqual({ absolute: getPage("/pt/about").meta.title });
    expect(ogImagePath(getPage("/pt/about"))).toBe("/og/pt/about.png");
    expect(ogImagePath(getPage("/"))).toBe("/og/en/home.png");
  });
});

describe("Markdown mirror", () => {
  it("has one path per page, the homes as index.md", () => {
    expect(mdPath(getPage("/"))).toBe("/index.md");
    expect(mdPath(getPage("/pt"))).toBe("/pt/index.md");
    expect(mdPath(getPage("/pt/work/okn-news-portals"))).toBe("/pt/work/okn-news-portals.md");
    expect(new Set(pages.map(mdPath)).size).toBe(pages.length);
  });
  it("carries the copy without production notes", () => {
    for (const p of pages) {
      expect(p.md.startsWith(`# ${p.h1}`), p.slug).toBe(true);
      expect(p.md).not.toContain("🛠");
    }
  });
});

describe("JSON-LD", () => {
  it("the full Person lives only on the home and /about", () => {
    for (const p of pages) {
      const persons = (jsonLd(p)["@graph"] as Node[]).filter((n) => n["@type"] === "Person");
      expect(persons.length, p.slug).toBe(["home", "about"].includes(pageKind(p)) ? 1 : 0);
    }
  });
  it("one ProfilePage per language, on /about", () => {
    const profiles = pages.filter((p) => (jsonLd(p)["@graph"] as Node[]).some((n) => n["@type"] === "ProfilePage"));
    expect(profiles.map((p) => p.slug).sort()).toEqual(["/about", "/pt/about"]);
  });
  it("@ids are absolute and Person and WebSite ids are shared across languages", () => {
    const en = graphOf("/"), pt = graphOf("/pt");
    const ids = (g: Node[]) => g.map((n) => n["@id"]).filter(Boolean) as string[];
    for (const id of [...ids(en), ...ids(pt)]) expect(id.startsWith("https://www.niloo.dev")).toBe(true);
    expect(en.find((n) => n["@type"] === "Person")!["@id"]).toBe(pt.find((n) => n["@type"] === "Person")!["@id"]);
    expect(pt.find((n) => n["@type"] === "WebPage")!.inLanguage).toBe("pt-BR");
  });
  it("cases are Articles with the copy's dates and a breadcrumb in the page language", () => {
    const g = graphOf("/pt/work/onofre-ai-sales-agent");
    const article = g.find((n) => n["@type"] === "Article")!;
    expect(article.datePublished).toBe(getPage("/pt/work/onofre-ai-sales-agent").meta.published);
    const crumbs = g.find((n) => n["@type"] === "BreadcrumbList")!.itemListElement as { name: string }[];
    expect(crumbs.map((c) => c.name)).toEqual(["Início", "Cases", "Onofre"]);
  });
  it("installable projects add a SoftwareApplication; Lycaria lists its three repos", () => {
    expect(graphOf("/projects/vee").some((n) => n["@type"] === "SoftwareApplication")).toBe(true);
    expect(graphOf("/projects/frog-ui").some((n) => n["@type"] === "SoftwareApplication")).toBe(false);
    const code = graphOf("/projects/lycaria").find((n) => n["@type"] === "SoftwareSourceCode")!;
    expect(code.hasPart).toHaveLength(3);
  });
  it("never uses Review, AggregateRating, FAQPage or HowTo", () => {
    const all = JSON.stringify(pages.map(jsonLd));
    for (const t of ["Review", "AggregateRating", "FAQPage", "HowTo"]) expect(all).not.toContain(`"@type":"${t}"`);
  });
  it("escapes < so the script cannot be closed by the copy", () => {
    expect(ldScript({ a: "</script>" })).toBe('{"a":"\\u003c/script>"}');
  });
});

describe("listing", () => {
  it("lists the 7 cases newest first and the projects in the Projects page order", () => {
    expect(listing("en", "work")).toHaveLength(7);
    const starts = listing("en", "work").map((x) => Number(x.start) || 0);
    expect([...starts].sort((a, b) => b - a)).toEqual(starts);
    expect(listing("pt", "projects").map((x) => x.file)).toEqual(listing("en", "projects").map((x) => x.file));
  });
});
