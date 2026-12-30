// Word search over the sections of the copy, for the MCP server. No index: the whole copy is about 40 short pages.
import type { Block, Page } from "@/lib/content/types";
import { plain } from "@/lib/markdown";

export type Hit = { slug: string; anchor: string; page: string; section: string; excerpt: string };

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const wordsOf = (s: string) => fold(s).match(/[\p{L}\p{N}]+/gu) || [];
const STOP = new Set("a an and at by for from how in is of on or the to what with com como da das de do dos e em na no o os para por que um uma".split(" "));

const blockText = (b: Block): string => {
  if (b.t === "ul") return b.items.join(" ");
  if (b.t === "quote") return b.lines.join(" ");
  if (b.t === "figure") return b.caption;
  if (b.t === "table") return [b.head, ...b.rows].map((r) => r.join(" ")).join(" ");
  return b.text;
};

/** Lists of links to other pages: they would win searches about those pages. */
const RELATED = /^(related|relacionados)$/;
const EXCERPT = 220;
/** The text around the first word that matches, cut at whole words. */
function excerptOf(text: string, terms: string[]) {
  const words = text.split(/\s+/).filter(Boolean);
  const at = Math.max(0, words.findIndex((w) => wordsOf(w).some((x) => terms.some((t) => x.startsWith(t)))));
  const from = Math.max(0, at - 8);
  let out = "";
  let i = from;
  while (i < words.length && out.length + words[i].length < EXCERPT) out += (out ? " " : "") + words[i++];
  return `${from ? "… " : ""}${out}${i < words.length ? " …" : ""}`;
}

/**
 * Sections with the most of the searched words first. A word counts more when few sections have it, and in a title
 * more than in the text, where the length of the section evens out (a long section repeats more words).
 */
export function search(pages: Page[], query: string, limit = 8): Hit[] {
  const all = [...new Set(wordsOf(query))];
  const meaningful = all.filter((w) => !STOP.has(w));
  const terms = meaningful.length ? meaningful : all;
  const secs = pages.flatMap((page) => {
    const h1 = wordsOf(plain(page.h1));
    return [{ id: "", title: "", blocks: page.intro }, ...page.sections.filter((x) => !RELATED.test(x.id))].map((s) => {
      const body = plain(s.blocks.map(blockText).join(" "));
      return { page, id: s.id, title: s.title, body, h1, inTitle: wordsOf(s.title), inBody: wordsOf(body) };
    });
  });
  const count = (words: string[], t: string) => words.filter((w) => w.startsWith(t)).length;
  const rarity = new Map(terms.map((t) => [t, Math.log(1 + secs.length / (1 + secs.filter((s) => count(s.inTitle, t) || count(s.inBody, t)).length))]));
  return secs
    .map((s) => {
      let found = 0, score = 0, here = false;
      for (const t of terms) {
        const inBody = count(s.inBody, t);
        const own = Math.min(count(s.inTitle, t), 1) * 2 + (inBody ? inBody / (inBody + 0.5 + s.inBody.length / 150) : 0);
        const points = own + Math.min(count(s.h1, t), 1) * 1.5;
        if (points) found++;
        if (own) here = true;
        score += points * rarity.get(t)!; // terms and the map have the same keys
      }
      // The page's title alone is no match for each of its sections, only for the page itself (its intro).
      return { s, found, score: here || !s.id ? score : 0 };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.found - a.found || b.score - a.score)
    .slice(0, limit)
    .map(({ s }) => ({ slug: s.page.slug, anchor: s.id ? `#${s.id}` : "", page: plain(s.page.h1), section: s.title, excerpt: excerptOf(s.body, terms) }));
}
