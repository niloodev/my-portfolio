// A page as text for a terminal (`curl -L niloo.dev`): the same windows as the desktop, drawn with box characters.
// Pure functions. 256 colors: every terminal reads them (some misread the truecolor codes), and 80 columns fit all.
import type { Block, Page } from "@/lib/content/types";
import { fileName, shortName } from "@/lib/desk/screens";
import { factItems, hasEntries, isActionRow, metaFields, plain, stripEmoji, type Field } from "@/lib/markdown";

export const WIDTH = 80;
const INNER = WIDTH - 4; // "│ " and " │"
const ESC = "\x1b[";
const RESET = `${ESC}0m`;
const SGR = { accent: "38;5;78", title: "1;38;5;78", strong: "1", dim: "38;5;245", link: "38;5;80" } as const;
type Style = keyof typeof SGR;

export const paint = (s: string, style?: Style) => (style && s ? `${ESC}${SGR[style]}m${s}${RESET}` : s);
export const stripAnsi = (s: string) => s.replace(/\x1b\[[\d;]*m/g, "");
/** Columns on screen: the copy is Latin text, where every character is one column (emoji are dropped before). */
const cols = (s: string) => [...stripAnsi(s)].length;

/** The links of a page, numbered in reading order; the list at the end of the page has their addresses. */
class Refs {
  readonly urls: string[] = [];
  constructor(private readonly abs: (url: string) => string) {}
  of(url: string) {
    const full = this.abs(url);
    const at = this.urls.indexOf(full);
    return at >= 0 ? at + 1 : this.urls.push(full);
  }
}

type Span = { text: string; style?: Style };
/** **bold**, `code` and [links](url) of a line of copy, as styled runs of text. */
function spans(text: string, refs: Refs, base?: Style): Span[] {
  const out: Span[] = [];
  let last = 0;
  for (const m of text.matchAll(/\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`/g)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), style: base });
    if (m[1] !== undefined) out.push(...spans(m[1], refs, "strong"));
    else if (m[2] !== undefined) out.push({ text: plain(m[2]), style: "link" }, { text: ` [${refs.of(m[3])}]`, style: "dim" });
    else out.push({ text: m[4], style: "accent" });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), style: base });
  return out;
}

/** Breaks styled text at spaces into lines of at most `width` columns; a longer word is cut. */
function wrap(runs: Span[], width: number): string[] {
  const words: Span[][] = [[]];
  for (const { text, style } of runs)
    text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) words.push([]);
      else words[words.length - 1].push({ text: part, style });
    });
  const lines: string[] = [];
  let line: Span[] = [], used = 0;
  // Runs of the same style share one color code, the space between two words of a link included.
  const add = (text: string, style?: Style) => {
    const prev = line[line.length - 1];
    if (prev && prev.style === style) prev.text += text;
    else line.push({ text, style });
    used += cols(text);
  };
  const flush = () => {
    lines.push(line.map((p) => paint(p.text, p.style)).join(""));
    line = [];
    used = 0;
  };
  for (const word of words) {
    const size = word.reduce((a, p) => a + cols(p.text), 0);
    if (!size) continue;
    if (used && used + 1 + size > width) flush();
    if (used) add(" ", line[line.length - 1].style === word[0].style ? word[0].style : undefined);
    for (const p of word) {
      let rest = [...p.text];
      while (rest.length) {
        if (used === width) flush();
        const cut = rest.slice(0, width - used);
        add(cut.join(""), p.style);
        rest = rest.slice(cut.length);
      }
    }
  }
  if (used) flush();
  return lines;
}

const hang = (lines: string[], first: string, rest = " ".repeat(cols(first))) => lines.map((l, i) => (i ? rest : first) + l);

/** "label  value" rows with the values aligned. */
function fields(rows: Field[], refs: Refs, width: number) {
  const pad = Math.min(24, Math.max(...rows.map((f) => cols(plain(f.label)))));
  return rows.flatMap((f) => {
    const label = wrap([{ text: plain(f.label), style: "dim" }], pad);
    const value = wrap(spans(f.value, refs), width - pad - 2);
    return Array.from({ length: Math.max(label.length, value.length) }, (_, i) => {
      const l = label[i] || "";
      return l + " ".repeat(pad - cols(l) + 2) + (value[i] || "");
    });
  });
}

function blockLines(b: Block, refs: Refs, width: number): string[] {
  if (b.t === "h3") return wrap(spans(b.text, refs, "strong"), width - 2).map((l, i) => (i ? "  " : paint("> ", "accent")) + l);
  if (b.t === "ul") {
    const facts = factItems(b.items);
    if (facts) return fields(facts, refs, width);
    return b.items.flatMap((it) => hang(wrap(spans(it, refs), width - 2), paint("▸ ", "accent")));
  }
  if (b.t === "quote")
    return b.lines.filter((l) => l.trim()).flatMap((l) => wrap(spans(l, refs), width - 2).map((x) => paint("▌ ", "accent") + x));
  // Code keeps its lines and its indentation; one that is too long goes on in the next line.
  if (b.t === "code")
    return [
      ...(b.file ? [paint(b.file, "dim")] : []),
      ...b.text.split("\n").flatMap((l) => {
        const chars = [...l.replace(/\t/g, "  ")];
        return Array.from({ length: Math.max(1, Math.ceil(chars.length / (width - 2))) }, (_, i) => `  ${paint(chars.slice(i * (width - 2), (i + 1) * (width - 2)).join(""), "accent")}`);
      }),
    ];
  if (b.t === "figure") return wrap([{ text: `[${b.caption}]`, style: "dim" }, { text: ` [${refs.of(b.src)}]`, style: "dim" }], width);
  if (b.t === "table") return fields(b.rows.map((r) => ({ label: r[0], value: r.slice(1).join(" · ") })), refs, width);
  const meta = metaFields(b.text);
  if (meta) return fields(meta, refs, width);
  const text = isActionRow(b.text) ? stripEmoji(b.text) : b.text;
  return text.split("\n").flatMap((l) => wrap(spans(l, refs), width));
}

/** Blocks with an empty line between them; an h3 stays with the text under it. */
function body(blocks: Block[], refs: Refs, width = INNER) {
  return blocks.flatMap((b, i) => [...(i && blocks[i - 1].t !== "h3" ? [""] : []), ...blockLines(b, refs, width)]);
}

/** A window: its file name in the title bar, as on the desktop. */
export function frame(title: string, lines: string[]) {
  const edge = (s: string) => paint(s, "dim");
  const row = (l: string) => `${edge("│")} ${l}${" ".repeat(INNER - cols(l))} ${edge("│")}`;
  return [
    `${edge("╭─")} ${paint(title, "accent")} ${edge(`${"─".repeat(WIDTH - 9 - cols(title))} × ─╮`)}`,
    ...["", ...lines, ""].map(row),
    edge(`╰${"─".repeat(WIDTH - 2)}╯`),
  ];
}

/** Two rows of pixels per line of text. */
export const pixelLines = (rows: boolean[][]) =>
  Array.from({ length: Math.ceil(rows.length / 2) }, (_, i) =>
    rows[i * 2].map((top, x) => (top ? (rows[i * 2 + 1]?.[x] ? "█" : "▀") : rows[i * 2 + 1]?.[x] ? "▄" : " ")).join("").trimEnd(),
  );

export type AnsiText = { links: string; navigate: string; plain: string; agent: string };
export type AnsiContext = {
  /** Who wrote an article and when. */
  byline?: string;
  t: AnsiText;
  /** The brand name as pixels. */
  brand: boolean[][];
  /** Absolute address of a link of the page. */
  abs: (url: string) => string;
  /** Pages to go to next: path without the slash, and what is there. */
  nav: { path: string; label: string }[];
  /** The page's Markdown address and the MCP server. */
  md: string;
  mcp: string;
};

export function renderAnsi(page: Page, { t, brand, abs, nav, md, mcp, byline }: AnsiContext): string {
  const refs = new Refs(abs);
  const out = ["", ...pixelLines(brand).map((l) => paint(l, "accent")), ""];
  const dek = page.meta?.dek ? ["", ...wrap([{ text: page.meta.dek, style: "strong" }], INNER), ...(byline ? ["", ...wrap([{ text: byline, style: "dim" }], INNER)] : [])] : [];
  const hero = [...wrap([{ text: plain(page.h1), style: "title" }], INNER), ...dek, "", ...body(page.intro, refs)];
  out.push(...frame(fileName(page.slug) === "home" ? "whoami.txt" : `${shortName(fileName(page.slug))}.md`, hero), "");
  for (const s of page.sections) {
    const title = `${shortName(s.id)}${hasEntries(s.blocks) ? "/" : ".md"}`;
    out.push(...frame(title, [...wrap([{ text: plain(s.title), style: "title" }], INNER), "", ...body(s.blocks, refs)]), "");
  }
  // Outside the frames, so an address can be selected or clicked whole.
  const digits = String(refs.urls.length).length;
  if (refs.urls.length) out.push(paint(t.links, "title"), ...refs.urls.map((u, i) => `${paint(`[${i + 1}]`.padStart(digits + 2), "dim")} ${u}`), "");
  const host = "niloo.dev";
  const room = WIDTH - 2;
  out.push(paint(t.navigate, "title"));
  for (const { path, label } of nav) {
    const cmd = `curl -L ${host}${path ? `/${path}` : ""}`;
    const note = cols(cmd) + 2 + cols(label) <= room ? label : ""; // the path already names it: a cut title adds nothing
    out.push(`  ${paint(cmd, "accent")}${note ? `  ${paint(note, "dim")}` : ""}`);
  }
  out.push("", `${paint(t.plain, "dim")} ${md}`, `${paint(t.agent, "dim")} ${mcp}`, "");
  return out.map((l) => l.trimEnd()).join("\n");
}
