// What the server hands to the desktop: only this page and the few facts of other pages it shows
// (menus, ls, next case, the mirror's section ids). Plain JSON, never the whole copy.
import type { Dated } from "@/components/content/Blocks";
import type { Page, Ui } from "@/lib/content/types";
import type { PageVisual } from "@/lib/desk/screens";

export type ListEntry = { slug: string; short: string; start: string; file: string };
export type NextEntry = ListEntry & { kind: "work" | "projects" };

export type DesktopData = {
  page: Page;
  ui: Ui;
  visuals: PageVisual[];
  work: ListEntry[];
  projects: ListEntry[];
  /** The case or project after this one (same order as the menus and ls). */
  next: NextEntry | null;
  /** The same page in the other language, and its section ids (the EN/PT link keeps the screen). */
  mirror: { slug: string; sections: string[] };
  /** The home's H1, printed by `whoami`. */
  whoami: string;
  date?: Dated;
};
