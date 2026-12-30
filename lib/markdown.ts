// Pure helpers over the copy's Markdown subset (no React). Shared by the server and the desktop.
import type { Block } from "@/lib/content/types";

/** Text without Markdown marks: **bold**, `code`, [label](url) -> label. */
export const plain = (s: string) => s.replace(/\*\*|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

/** What a project is, from the title of its page: "vee: a journal for Windows" -> "a journal for Windows". */
export const afterName = (h1: string) => plain(h1).replace(/^[^:]*: /, "");

/** Ids without accents, as in career-kb (#o-que-dizem, #formacao-e-idiomas). */
export const slugify = (s: string) =>
  plain(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const stripEmoji = (s: string) => s.replace(/\p{Extended_Pictographic}️?/gu, "").trim();

export type MdLink = { label: string; url: string };
export const links = (text: string): MdLink[] =>
  [...text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map((m) => ({ label: m[1], url: m[2] }));

/** A paragraph made only of links (and separators or emoji): a row of actions. */
export const isActionRow = (text: string) =>
  links(text).length >= 2 &&
  text
    .replace(/\[[^\]]+\]\([^)]+\)/g, "")
    .replace(/[·\s]/g, "")
    .replace(/\p{Extended_Pictographic}/gu, "").length === 0;

export type Field = { label: string; value: string };
const isMatch = (m: RegExpMatchArray | null): m is RegExpMatchArray => m !== null;
/** "**By:** x · **Company:** y · ..." (3 or more fields) -> fields; anything else -> null. */
export const metaFields = (text: string): Field[] | null => {
  const parts = text.split(/\s·\s(?=\*\*)/);
  if (parts.length < 3 || !parts.every((p) => /^\*\*[^*]+:\*\*/.test(p))) return null;
  const fields = parts.map((p) => p.match(/^\*\*([^*]+):\*\*\s*([\s\S]*)$/));
  return fields.every(isMatch) ? fields.map((m) => ({ label: m[1], value: m[2] })) : null;
};

/** A list where every item is "**Label:** value". */
export const factItems = (items: string[]): Field[] | null => {
  const fields = items.map((it) => it.match(/^\*\*([^*]+):\*\*\s*([\s\S]*)$/));
  return fields.every(isMatch) ? fields.map((m) => ({ label: m[1], value: m[2] })) : null;
};

/** An entry of a folder: an h3 with a link, followed by its paragraph. */
export const isEntry = (blocks: Block[], i: number) => {
  const b = blocks[i];
  return b?.t === "h3" && links(b.text).length > 0 && blocks[i + 1]?.t === "p";
};
export const hasEntries = (blocks: Block[]) => blocks.some((_, i) => isEntry(blocks, i));

export const isExternal = (url: string) => /^https?:/.test(url) && !/(^|\.)niloo\.dev/.test(new URL(url).hostname);

export type Part = { title: string | null; blocks: Block[] };
/** Splits a section into parts: leading blocks, then one part per plain (non-entry) h3. */
export function parts(blocks: Block[]): Part[] {
  const out: Part[] = [{ title: null, blocks: [] }];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.t === "h3" && !isEntry(blocks, i)) {
      out.push({ title: plain(b.text), blocks: [] });
      continue;
    }
    out[out.length - 1].blocks.push(b);
  }
  return out.filter((p) => p.title || p.blocks.length);
}

/** Size of a run of blocks, the unit of the desk budgets. */
export const weight = (blocks: Block[]) => JSON.stringify(blocks).length;
export const hasMail = (blocks: Block[]) => JSON.stringify(blocks).includes("mailto:");
