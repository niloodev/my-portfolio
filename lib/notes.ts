// The blog, Field Notes: the shapes of its timeline and how it splits into screens. Pure functions, shared by the
// server and the desktop; the posts themselves come from lib/content/notes.ts.
import type { Picture } from "@/lib/content/types";
import { unPt, type Lang } from "@/lib/site";

export type PostKind = "article" | "note" | "ship";
export const KINDS: PostKind[] = ["article", "note", "ship"];
/** One post of the timeline. `n` is its place in the order of publication: the first post ever is 1. */
export type Entry = { id: string; n: number; iso: string; text: string } & (
  | { kind: "article"; title: string; href: string; cover: Picture; minutes: number }
  | { kind: "note" }
  | { kind: "ship"; title: string; href: string }
);

/** An article has a page of its own: /notes/<slug>. */
export const isPost = (slug: string) => /^\/notes\/./.test(unPt(slug));
export const isBlog = (slug: string) => unPt(slug) === "/notes";

// Written here and not asked to Intl, whose short months change between the server and a browser.
const MONTHS: Record<Lang, string[]> = {
  en: "January February March April May June July August September October November December".split(" "),
  pt: "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" "),
};
const monthOf = (iso: string, lang: Lang) => MONTHS[lang][Number(iso.slice(5, 7)) - 1];
const shortMonth = (iso: string, lang: Lang) => monthOf(iso, lang).slice(0, 3);
/** "Dec 28", "28 dez": the day beside a post, where the month above it has the year. */
export const dayLabel = (iso: string, lang: Lang) => (lang === "pt" ? `${iso.slice(8)} ${shortMonth(iso, lang)}` : `${shortMonth(iso, lang)} ${iso.slice(8)}`);
export const monthLabel = (iso: string, lang: Lang) => (lang === "pt" ? `${monthOf(iso, lang)} de ${iso.slice(0, 4)}` : `${monthOf(iso, lang)} ${iso.slice(0, 4)}`);
export const number = (n: number) => `#${String(n).padStart(2, "0")}`;

/** Runs of posts of the same month, in the order they come. */
export function byMonth(entries: Entry[]): { month: string; entries: Entry[] }[] {
  const out: { month: string; entries: Entry[] }[] = [];
  for (const e of entries) {
    const month = e.iso.slice(0, 7), last = out[out.length - 1];
    if (last?.month === month) last.entries.push(e);
    else out.push({ month, entries: [e] });
  }
  return out;
}

export const PER_SCREEN = 12;
export type NotesScreen = { id: string; label: string; entries: Entry[] };
/** The screens of the timeline, newest first, each named by the months it covers. There is always one, even empty. */
export function notesScreens(entries: Entry[], lang: Lang): NotesScreen[] {
  const runs: Entry[][] = [];
  for (let i = 0; i < entries.length || !i; i += PER_SCREEN) runs.push(entries.slice(i, i + PER_SCREEN));
  return runs.map((run, i) => {
    const first = run[0]?.iso, last = run[run.length - 1]?.iso;
    const year = (iso: string) => iso.slice(0, 4);
    const label = !first
      ? ""
      : first.slice(0, 7) === last.slice(0, 7)
        ? `${shortMonth(first, lang)} ${year(first)}`
        : `${shortMonth(first, lang)}${year(first) === year(last) ? "" : ` ${year(first)}`} · ${shortMonth(last, lang)} ${year(last)}`;
    return { id: `page-${i + 1}`, label, entries: run };
  });
}
