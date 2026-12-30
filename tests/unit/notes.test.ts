// The blog over the sample posts of tests/fixtures/notes (the real copy may have none yet).
import { describe, expect, it, vi } from "vitest";

vi.mock("@/content/content.json", async () => {
  const { fixtureContent } = await import("../../scripts/build-fixtures.mjs");
  return { default: fixtureContent().content };
});

import { isPost as isPostOfBuild, finishPosts, losslessSize, parseBlocks, parsePage, readStream, readingOf } from "../../scripts/copy.mjs";
import { WIDTH, stripAnsi } from "@/lib/ansi";
import { content, getPage } from "@/lib/content";
import { blogIsOpen, listPosts, timeline, withTimeline } from "@/lib/content/notes";
import { blogScreens, screenOfHash } from "@/lib/desk/screens";
import { atom } from "@/lib/feed";
import { TOOLS } from "@/lib/mcp/tools";
import { PER_SCREEN, byMonth, dayLabel, isPost, monthLabel, notesScreens, number } from "@/lib/notes";
import { ansiPage } from "@/lib/pages/ansi";
import { desktopData } from "@/lib/pages/desktop";
import { isOpenWater, openWater, perSection, wide } from "@/lib/pond";
import { alternates, isListed, jsonLd, markdownDoc, metadataFor } from "@/lib/seo";
import sitemap from "@/app/sitemap";

type Node = Record<string, unknown> & { "@type": string };
const node = (slug: string, type: string) => (jsonLd(getPage(slug))["@graph"] as Node[]).find((n) => n["@type"] === type)!;

describe("the Markdown of an article", () => {
  it("reads code, pictures and pull quotes", () => {
    const blocks = parseBlocks(['```ts a b.ts', "const x = 1;", "", "  # y", "```", "text", '![alt](a.webp "Caption")', "> ! A sentence", "> goes on", "", "> A quote"]);
    expect(blocks).toEqual([
      { t: "code", lang: "ts", file: "a b.ts", text: "const x = 1;\n\n  # y" },
      { t: "p", text: "text" },
      { t: "figure", src: "a.webp", alt: "alt", caption: "Caption" },
      { t: "quote", lines: ["A sentence", "goes on"], pull: true },
      { t: "quote", lines: ["A quote"] },
    ]);
  });
  it("a # inside the code is not a title", () => {
    const page = parsePage("---\nslug: /notes/x\n---\n# Title\n\n## One\n\n```bash\n# comment\n## another\n```\n\n## Two\n", "2026-01-01");
    expect(page.h1).toBe("Title");
    expect(page.sections.map((s: { id: string }) => s.id)).toEqual(["one", "two"]);
  });
  it("counts the words that are read, without the code and the addresses", () => {
    const words = (md: string) => readingOf(parsePage(`---\nslug: /notes/x\n---\n# T\n\n${md}`, null)).words;
    expect(words("one two [three](/four/five) **six** don't")).toBe(5);
    expect(words("```\nnot counted\n```")).toBe(0);
    expect(readingOf(parsePage(`---\nslug: /notes/x\n---\n# T\n\n${"word ".repeat(221)}`, null)).minutes).toBe(2);
  });
});

describe("what the build refuses", () => {
  const article = (over = "", body = "## A\n\ntext") =>
    `---\nslug: /notes/x\ntitle: T\ndescription: D\npublished: 2026-01-02\ndek: K\ncover: cover.webp\ncover_alt: A\n${over}\n---\n# T\n\n${body}\n`;
  const check = (en: string, pt = en.replace("/notes/x", "/pt/notes/x")) => {
    const pages = Object.fromEntries([en, pt].map((raw) => parsePage(raw, null)).map((p) => [p.slug, p]));
    const webp = Buffer.concat([Buffer.from("RIFF0000WEBPVP8 "), Buffer.alloc(20, 1)]);
    return finishPosts(pages, (_: string, file: string) => (file === "missing.webp" ? null : webp)).problems.join("\n");
  };
  it("takes a complete article", () => expect(check(article())).toBe(""));
  it("an article without its cover, its day, its sections or its other language", () => {
    expect(check(article().replace("cover: cover.webp", "cover: missing.webp"))).toMatch(/missing\.webp is missing/);
    expect(check(article().replace("2026-01-02", "2026-02-31"))).toMatch(/published needs a day/);
    expect(check(article("updated: 2025-01-01"))).toMatch(/updated needs a day after/);
    expect(check(article("", "only text"))).toMatch(/at least one section/);
    expect(check(article("project: /projects/nope"))).toMatch(/not the EN page of a project/);
    const alone = finishPosts({ "/notes/x": parsePage(article(), null) }, () => null).problems.join("\n");
    expect(alone).toMatch(/no version in the other language/);
    expect(check(article(), article().replace("/notes/x", "/pt/notes/x").replace("## A", "## A\n\n## B"))).toMatch(/differ between EN and PT/);
  });
  it("the build and the site agree on what an article is", () => {
    for (const slug of [...Object.keys(content.pages), "/notes/x", "/pt/notes/x", "/notesx", "/pt/notes"]) expect(isPostOfBuild(slug), slug).toBe(isPost(slug));
  });
  it("only a cover can be lossless, and then it is pixel art", () => {
    const bytes = Buffer.concat([Buffer.from("RIFF0000WEBPVP8L0000"), Buffer.from([0x2f, 0xaf, 0xc4, 0x9d, 0x00])]);
    expect(losslessSize(bytes)).toEqual({ width: 1200, height: 632 });
    expect(getPage("/notes/sample-full").cover).toMatchObject({ width: 1200, height: 632, art: true });
    expect(getPage("/notes/sample-old").cover).not.toHaveProperty("art");
    const pages = { "/notes/x": parsePage(article("", '## A\n\n![a](a.webp "b")'), null) };
    expect(finishPosts(pages, () => bytes).problems.join("\n")).toMatch(/a\.webp is missing .* or is not a plain lossy WebP/);
  });
  it("a picture without words", () => expect(check(article("", "## A\n\n![](a.webp)"))).toMatch(/needs an alt text and a caption/));
  it("a short post with a repeated id, a wrong day, one language or an unknown project", () => {
    const ok = { id: "a", kind: "note", date: "2026-01-01", text: { en: "x", pt: "x" } };
    const problems = (...items: object[]) => readStream({ items }, content.pages).problems.join("\n");
    expect(problems(ok)).toBe("");
    expect(problems(ok, ok)).toMatch(/repeated id/);
    expect(problems({ ...ok, id: "sample-full" })).toMatch(/repeated id/); // an article has it
    expect(problems({ ...ok, id: "page-2" })).toMatch(/cannot be top or page-N/);
    expect(problems({ ...ok, date: "2026-13-01" })).toMatch(/date needs a day/);
    expect(problems({ ...ok, text: { en: "x" } })).toMatch(/both languages/);
    const ship = (version: string, date = "2026-01-01") => ({ ...ok, id: `v${version.replaceAll(".", "-")}`, kind: "ship", project: "/projects/vee", version, date });
    expect(problems(ship("1.5.0"), ship("1.6.0"))).toMatch(/v1-6-0 is newer than v1-5-0 .* put it above/);
    expect(problems(ship("1.9.0"), ship("1.10.0"))).toMatch(/v1-10-0 is newer/);
    expect(problems(ship("1.6.0"), ship("1.5.0"))).toBe("");
    expect(problems(ship("1.5.0"), ship("1.6.0", "2026-01-02"))).toBe(""); // on other days, the date decides
    expect(problems({ ...ok, kind: "ship", project: "/projects/nope" })).toMatch(/no version[\s\S]*has no page/);
  });
});

describe("the timeline", () => {
  const en = timeline("en"), pt = timeline("pt");
  it("goes from the newest to the oldest, and the first post ever is 1", () => {
    expect(en).toHaveLength(30);
    expect(en.map((e) => e.iso)).toEqual([...en.map((e) => e.iso)].sort().reverse());
    expect(en.map((e) => e.n)).toEqual(Array.from({ length: 30 }, (_, i) => 30 - i));
  });
  it("is the same in the two languages", () => expect(pt.map((e) => [e.id, e.n, e.kind])).toEqual(en.map((e) => [e.id, e.n, e.kind])));
  it("on one day: the article, what shipped, the notes, and each kind in the order of the file", () => {
    const text = { en: "x", pt: "x" }, date = "2026-12-22"; // the day of sample-full
    const added = [
      { id: "b-note", kind: "note" as const, date, text },
      { id: "a-note", kind: "note" as const, date, text },
      { id: "a-ship", kind: "ship" as const, date, text, project: "/projects/vee", version: "1" },
    ];
    content.stream.push(...added);
    expect(timeline("en").filter((e) => e.iso === date).map((e) => e.id)).toEqual(["sample-full", "a-ship", "b-note", "a-note"]);
    content.stream.splice(-added.length);
  });
  it("splits into screens named by their months, and a hash finds the screen of a post", () => {
    const screens = notesScreens(en, "en");
    expect(screens.map((s) => s.entries.length)).toEqual([PER_SCREEN, PER_SCREEN, 6]);
    expect(screens.map((s) => s.label)).toEqual(["Dec · Nov 2026", "Nov · Sep 2026", "Aug 2026"]);
    const tasks = blogScreens(screens, "Overview");
    expect(screenOfHash(tasks, `#${en[13].id}`)).toBe(1);
    expect(screenOfHash(tasks, "#page-3")).toBe(2);
    expect(notesScreens([], "en")).toEqual([{ id: "page-1", label: "", entries: [] }]);
  });
  it("names a run that crosses the year with both years", () => {
    const run = [{ ...en[0], iso: "2027-01-03" }, { ...en[1], iso: "2026-11-30" }];
    expect(notesScreens(run, "pt")[0].label).toBe("jan 2027 · nov 2026");
  });
  it("writes the days and the months in each language", () => {
    expect([dayLabel("2026-03-09", "en"), dayLabel("2026-03-09", "pt")]).toEqual(["Mar 09", "09 mar"]);
    expect([monthLabel("2026-03-09", "en"), monthLabel("2026-03-09", "pt")]).toEqual(["March 2026", "março de 2026"]);
    expect([number(3), number(120)]).toEqual(["#03", "#120"]);
    expect(byMonth(en).map((m) => m.month)).toEqual([...new Set(en.map((e) => e.iso.slice(0, 7)))]);
  });
});

describe("search engines and agents", () => {
  it("the blog is a Blog with its articles, dated by its newest post", () => {
    const blog = node("/pt/notes", "Blog");
    expect(blog["@id"]).toBe("https://www.niloo.dev/pt/notes#blog");
    expect(blog.inLanguage).toBe("pt-BR");
    expect(blog.dateModified).toBe("2026-12-28");
    expect((blog.blogPost as Node[]).map((p) => p.url)).toEqual(listPosts("pt").map((p) => `https://www.niloo.dev${p.slug}`));
  });
  it("an article is a BlogPosting with the dates, the size and the author that the page shows", () => {
    const post = node("/notes/sample-full", "BlogPosting");
    expect(post).toMatchObject({ datePublished: "2026-12-22", dateModified: "2026-12-27", inLanguage: "en", keywords: ["Testing", "Sample data"], timeRequired: `PT${getPage("/notes/sample-full").reading!.minutes}M` });
    expect(post.author).toMatchObject({ "@id": "https://www.niloo.dev/#person", name: "Ezequiel Nilo" });
    expect((post.image as Node).url).toMatch(/^https:\/\/www\.niloo\.dev\/.+\/sample-full\/cover\.[0-9a-f]{8}\.webp$/);
    expect(post.isPartOf).toMatchObject({ "@id": "https://www.niloo.dev/notes#blog" });
    expect(node("/notes/sample-short", "BlogPosting")).not.toHaveProperty("keywords"); // no tags, nothing empty
    expect(node("/notes/sample-short", "BlogPosting").dateModified).toBe("2026-12-15"); // never changed: the day it came out
    const crumbs = node("/pt/notes/sample-full", "BreadcrumbList").itemListElement as { name: string }[];
    expect(crumbs.map((c) => c.name)).toEqual(["Início", "Notas de campo", "Um artigo de exemplo com tudo dentro"]);
  });
  it("the head has the article's dates, its feed and its mirror", () => {
    const m = metadataFor(getPage("/pt/notes/sample-full"));
    expect(m.openGraph).toMatchObject({ type: "article", publishedTime: "2026-12-22", modifiedTime: "2026-12-27", tags: ["Testing", "Sample data"] });
    expect(m.alternates?.types).toEqual({ "text/markdown": "/pt/notes/sample-full.md", "application/atom+xml": "/pt/notes/feed.xml" });
    expect(alternates(getPage("/pt/notes/sample-full")).languages.en).toBe("https://www.niloo.dev/notes/sample-full");
  });
  it("the sitemap has the blog and its articles with their own days", () => {
    const days = Object.fromEntries(sitemap().map((x) => [x.url.replace("https://www.niloo.dev", ""), x.lastModified]));
    expect(days["/notes/sample-full"]).toBe("2026-12-27");
    expect(days["/notes/sample-old"]).toBe("2026-08-14");
    expect(days["/pt/notes"]).toBe("2026-12-28");
  });
  it("the Markdown of an article has absolute pictures and its code as it is", () => {
    const md = markdownDoc(getPage("/notes/sample-full"));
    expect(md).toMatch(/!\[A board with columns\]\(https:\/\/www\.niloo\.dev\/notes-fixtures\/sample-full\/board\.[0-9a-f]{8}\.webp "The first figure/);
    expect(md).toContain("```ts approve.ts\n# not a title");
    expect(md).toContain("> A sentence people remember"); // the mark of a pull quote is only for the site
    expect(md).not.toContain("> !");
  });
  it("an article says who wrote it and when, wherever it is read without its page", () => {
    const byline = "By Ezequiel Nilo (niloodev) · 2026-12-22 · updated 2026-12-27 · 3 min read";
    const md = markdownDoc(getPage("/notes/sample-full"));
    expect(md.startsWith(`# A sample article with everything in it\n\n**Sample text for the tests`)).toBe(true);
    expect(md).toContain(`\n\n${byline}\n\n![A pond in pixel art](https://www.niloo.dev/`);
    expect(stripAnsi(ansiPage(getPage("/notes/sample-full")))).toContain(byline);
    expect(markdownDoc(getPage("/pt/notes/sample-short"))).toContain("Por Ezequiel Nilo (niloodev) · 2026-12-15 · 1 min de leitura");
  });
  it("the links of the code are left as they are", () => {
    const page = { ...getPage("/notes/sample-full"), md: "# T\n\n[a](/a)\n\n```md\n[b](/b)\n> ! c\n```\n\n[d](/d)" };
    expect(markdownDoc(page)).toMatch(/\[a\]\(https:[\s\S]*\[b\]\(\/b\)\n> ! c[\s\S]*\[d\]\(https:/);
  });
  it("the Markdown of the blog has every post, the short ones whole", () => {
    const md = markdownDoc(getPage("/pt/notes"));
    for (const e of timeline("pt")) expect(md).toMatch(new RegExp(`${number(e.n)}(\\]\\(https://www\\.niloo\\.dev/pt/notes#${e.id}\\))? · ${e.iso} · `));
    expect(md).toContain("Nota: Uma nota de exemplo de duas linhas");
    expect(md).toContain("](https://www.niloo.dev/pt/notes/sample-full)");
    expect(md).not.toMatch(/\]\(\//);
  });
  it("the feed has one entry per post, whole, with nothing relative and well closed", () => {
    for (const lang of ["en", "pt"] as const) {
      const xml = atom(lang);
      expect(xml.match(/<entry>/g)).toHaveLength(30);
      expect(new Set(xml.match(/<id>[^<]+<\/id>/g)).size).toBe(31);
      expect(xml).toContain("&lt;pre&gt;&lt;code&gt;# not a title");
      expect(xml).toContain("answer !== &amp;quot;yes&amp;quot;");
      expect(xml).not.toMatch(/(href|src)=&quot;\//);
      expect(xml.replace(/<\?xml.*\?>/, "").replace(/<[^>]+\/>|<(\w+)[^>]*>[^<]*<\/\1>/g, "").match(/<\w+/g)).toHaveLength(32); // feed, author and the entries
    }
  });
  it("a terminal gets the timeline and the article in 80 columns, with the code", () => {
    for (const slug of ["/notes", "/pt/notes/sample-full"])
      for (const l of ansiPage(getPage(slug)).split("\n").map(stripAnsi)) expect([...l].length, l).toBeLessThanOrEqual(WIDTH);
    const text = stripAnsi(ansiPage(getPage("/notes/sample-full")));
    expect(text).toContain("  const plan = await agent.plan(request);");
    expect(text).toContain("[The first figure, with its caption. Sample data.]");
    expect(text).toContain("curl -L niloo.dev/notes/sample-short");
    expect(stripAnsi(ansiPage(getPage("/")))).toContain("curl -L niloo.dev/notes ");
  });
  it("the MCP server finds a note by its words and points to the blog", () => {
    const run = (name: string, args: object) => TOOLS.find((t) => t.name === name)!.run(args as never);
    expect(run("search", { query: "sample note two lines" })).toMatch(/https:\/\/www\.niloo\.dev\/notes#sample-note-\d+/);
    expect(run("whoami", {})).toContain("https://www.niloo.dev/notes");
    expect(run("get_page", { slug: "/notes" })).toContain("[#30](https://www.niloo.dev/notes#sample-ship-0) · 2026-12-28");
  });
});

describe("before the first article", () => {
  it("nothing leads to the blog, and search engines are told to wait", () => {
    const posts = Object.entries(content.pages).filter(([slug]) => /\/notes\/./.test(slug));
    for (const [slug] of posts) delete content.pages[slug];
    expect(blogIsOpen()).toBe(false);
    expect(isListed(getPage("/notes"))).toBe(false);
    expect(metadataFor(getPage("/notes")).robots).toEqual({ index: false, follow: true });
    expect(sitemap().some((x) => x.url.includes("/notes"))).toBe(false);
    expect(desktopData("/").notes).toEqual([]);
    expect(ansiPage(getPage("/"))).not.toContain("/notes");
    expect(withTimeline(getPage("/notes")).sections.length).toBeGreaterThan(0); // what shipped is still there
    for (const [slug, page] of posts) content.pages[slug] = page;
    expect(blogIsOpen()).toBe(true);
  });
});

describe("the desk", () => {
  it("an article leads to the one before it, and the oldest to the newest", () => {
    expect(desktopData("/notes/sample-full").next).toMatchObject({ slug: "/notes/sample-short", kind: "notes" });
    expect(desktopData("/pt/notes/sample-old").next?.slug).toBe("/pt/notes/sample-full");
    expect(desktopData("/pt/notes/sample-full").post).toMatchObject({ project: { name: "frog-devland", href: "/pt/projects/frog-devland" }, updated: { iso: "2026-12-27" } });
  });
  it("the eyes only come up in open water, wherever they are asked for", () => {
    const ponds = [[134, 118], [76, 160], [98, 140], [118, 72], [180, 170]].map(([w, h]) => wide(w, h));
    for (const c of [...ponds, ...[1, 2, 5, 8, 12].map((n) => perSection(76, 58, n))]) {
      // Enough open water for a dive to end somewhere else.
      const open = Array.from({ length: c.w * c.h }, (_, i) => isOpenWater(c, [i % c.w, Math.floor(i / c.w)])).filter(Boolean).length;
      expect(open, `${c.w}x${c.h} with ${c.pads.length} pads`).toBeGreaterThan(100);
      const places: [number, number][] = [c.eyes, ...c.pads.map((p): [number, number] => [p.x - 8, p.y]), [0, 0], [c.w, c.h]];
      for (const at of places) {
        const eyes = openWater(c, at);
        expect(eyes, `${c.w}x${c.h} with ${c.pads.length} pads`).not.toBeNull();
        expect(isOpenWater(c, eyes!)).toBe(true);
        for (const p of c.pads) {
          const inside = Array.from({ length: 16 * 7 }, (_, i) => [eyes![0] + (i % 16), eyes![1] + Math.floor(i / 16)]).some(([x, y]) => ((x - p.x) / p.r) ** 2 + ((y - p.y) / (p.r * 0.5)) ** 2 <= 1);
          expect(inside).toBe(false);
        }
      }
    }
  });
  it("the pond fits the room it has, with one lily pad per section", () => {
    for (const [w, h] of [[134, 118], [76, 160], [98, 140], [300, 60]]) {
      const c = wide(w, h);
      for (const p of c.pads) expect(p.y, `${w}x${h}`).toBeGreaterThan(c.hz);
    }
    for (const n of [1, 2, 5, 12]) {
      const c = perSection(72, 58, n);
      expect(c.pads).toHaveLength(n);
      for (const p of c.pads) {
        expect(p.x - p.r).toBeGreaterThanOrEqual(0);
        expect(p.x + p.r).toBeLessThanOrEqual(72);
        expect(p.y + p.r / 2).toBeLessThan(58);
      }
    }
  });
});
