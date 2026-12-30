import { describe, expect, it } from "vitest";
import { WIDTH, pixelLines, renderAnsi, stripAnsi, type AnsiContext } from "@/lib/ansi";
import { svgPixels } from "@/lib/brand";
import { content } from "@/lib/content";
import type { Page } from "@/lib/content/types";
import { ansiPage } from "@/lib/pages/ansi";
import { isListed } from "@/lib/seo";

const pages = Object.values(content.pages);
const lines = (p: Page) => ansiPage(p).split("\n");

describe("a page in the terminal", () => {
  it("fits 80 columns, with every frame closed at the last one", () => {
    for (const p of pages)
      for (const l of lines(p).map(stripAnsi)) {
        expect([...l].length, `${p.slug}: ${l}`).toBeLessThanOrEqual(WIDTH);
        if (/^[│╭╰]/.test(l)) expect([...l].length, `${p.slug}: ${l}`).toBe(WIDTH);
      }
  });
  it("closes every color on its own line and has no other control character", () => {
    for (const p of pages)
      for (const l of lines(p)) {
        const codes = l.match(/\x1b\[[\d;]*m/g) || [];
        expect(codes.filter((c) => c === "\x1b[0m").length * 2, p.slug).toBe(codes.length);
        expect(stripAnsi(l), p.slug).not.toMatch(/[\x00-\x1f\x7f]/);
      }
  });
  it("has every section, every link of the copy and no Markdown left", () => {
    for (const p of pages) {
      const text = stripAnsi(ansiPage(p));
      for (const s of p.sections) expect(text, `${p.slug} ${s.title}`).toContain(s.title.slice(0, 40));
      for (const m of p.md.matchAll(/\]\(([^)]+)\)/g)) {
        const url = m[1].startsWith("/") ? `https://www.niloo.dev${m[1]}`.replace(/\/$/, "") : m[1].startsWith("#") ? m[1] : m[1];
        expect(text, `${p.slug} ${url}`).toContain(url);
      }
      // Code is printed as it is, and a glob like `src/**` is not Markdown.
      const code = [p.intro, ...p.sections.map((x) => x.blocks)].flat().flatMap((b) => (b.t === "code" ? b.text.split("\n") : []));
      const prose = code.filter((l) => l.trim()).reduce((rest, l) => rest.replace(l.trim(), ""), text);
      expect(prose, p.slug).not.toMatch(/\*\*|\]\(|📫/);
    }
  });
  it("the home points to every page, a case to the next one", () => {
    const home = stripAnsi(ansiPage(content.pages["/"]));
    for (const p of pages.filter((x) => x.lang === "en" && x.slug !== "/" && isListed(x))) expect(home).toContain(`curl -L niloo.dev${p.slug}`);
    expect(home).toContain("curl -L niloo.dev/pt ");
    expect(stripAnsi(ansiPage(content.pages["/pt/work/okn-news-portals"]))).toMatch(/curl -L niloo\.dev\/pt\/work\/(?!okn)/);
  });
});

describe("the renderer", () => {
  const ctx: AnsiContext = { t: content.ansi.en, brand: [], abs: (u) => u, nav: [], md: "", mcp: "" };
  const page = (text: string) => ({ slug: "/x", h1: "X", intro: [{ t: "p", text }], sections: [] }) as unknown as Page;
  it("numbers a repeated link once and cuts a word longer than the line", () => {
    const text = stripAnsi(renderAnsi(page(`[a](/a) [b](/b) [a again](/a) ${"ß".repeat(200)}`), ctx));
    expect(text).toContain("a [1] b [2] a again [1]");
    expect(text.match(/ß/g)).toHaveLength(200);
  });
  it("draws the brand from its SVG", () => {
    expect(pixelLines([[true, false], [true, true], [false, true]])).toEqual(["█▄", " ▀"]);
    const rows = pixelLines(svgPixels(content.marca["nome-tela"]));
    expect(rows).toHaveLength(3);
    expect(rows[2].endsWith("█".repeat(14))).toBe(true);
  });
});
