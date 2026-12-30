// What the server hands to the desktop: only this page and the few facts of other pages it shows
// (menus, ls, next case, the mirror's section ids). Plain JSON, never the whole copy.
import type { Dated } from "@/components/content/Blocks";
import type { Cover as ArticleCover, Page, Ui } from "@/lib/content/types";
import type { Entry } from "@/lib/notes";
import type { PageVisual } from "@/lib/desk/screens";

// One listing type for the server and the desktop (a type-only import: nothing of the copy reaches the client).
export type { ListItem as ListEntry } from "@/lib/content";
import type { ListItem } from "@/lib/content";
export type NextEntry = ListItem & { kind: "work" | "projects" | "notes" };

/** A screenshot in the language of the page. */
export type Shot = { id: string; src: string; width: number; height: number; clip?: string[]; alt: string; caption: string; note?: string };
/** The cover of a project, for the lists. `about` is the title of its page without the name. */
export type Cover = Omit<Shot, "id" | "clip" | "caption" | "note"> & { from?: "bottom"; href: string; about: string };
export type ShotSet = { version: string; captured: Dated; shots: Shot[] };

/** What the desk of an article shows from outside its own text. */
export type PostData = {
  published: Dated;
  updated?: Dated;
  /** The article that came out before this one; the oldest leads to the newest. */
  next: Extract<Entry, { kind: "article" }> | null;
  project: { name: string; about: string; href: string } | null;
};

/** The article of the blog about a project. */
export type ArticleLink = { title: string; dek: string; href: string; minutes: number; published: Dated; cover?: ArticleCover };

export type DesktopData = {
  page: Page;
  ui: Ui;
  visuals: PageVisual[];
  work: ListItem[];
  projects: ListItem[];
  /** The articles of the blog, newest first. Empty until the first one is out, and then nothing leads to the blog. */
  notes: ListItem[];
  /** The case or project after this one (same order as the menus and ls). */
  next: NextEntry | null;
  /** The same page in the other language, and its section ids (the EN/PT link keeps the screen). */
  mirror: { slug: string; sections: string[] };
  /** The brand name (NIL + the symbol for "oo"), as SVG at 2x: one pixel of it is one pixel of Silkscreen at 16 px. */
  brand: string;
  /** The home's H1, printed by `whoami`. */
  whoami: string;
  date?: Dated;
  /** The symbol of the brand as a pixel grid, only where there is a pond. */
  brandGrid: string[];
  /** Every post of the blog, only on its page. */
  blog: Entry[] | null;
  /** Only on an article. */
  post: PostData | null;
  /** On a project: the newest article about it. */
  article: ArticleLink | null;
  /** The screenshots of this project. */
  gallery: ShotSet | null;
  /** The cover of each project by EN slug, only on the pages that list projects. */
  covers: Record<string, Cover>;
};
