// The words of devland.3d as the career-kb hands them over (EN and PT in every leaf), and how to read one language of them.
import type { T } from "@/lib/content/types";
import type { Lang } from "@/lib/site";
import type { SECRETS } from "./place";
import type { Words } from "./play";
import type { IslandId } from "./things";
import type { Problem, Request } from "./story";

export type Localized<W> = W extends string ? T : { [K in keyof W]: Localized<W[K]> };
export type CardText = Record<"title" | "effect" | "yes" | "no" | "command", string>;
export type SceneText = {
  lead: string;
  /** Before anything is downloaded. */
  ask: Omit<CardText, "command">;
  labels: Record<"picture" | "open" | "loading" | "refused" | "failed" | "anyway" | "withYes" | "canvas" | "feed" | "armed" | "flag" | "again", string>;
  names: Record<IslandId, string>;
  chips: Record<Problem, string>;
  secrets: Record<(typeof SECRETS)[number], string>;
  cards: Record<Request, CardText>;
  words: Words;
};
/** `to` is the section that the last request opens. */
export type SceneData = Localized<SceneText> & { to: string };

export function inLanguage<W>(node: Localized<W>, lang: Lang): W;
export function inLanguage(node: unknown, lang: Lang): unknown {
  if (Array.isArray(node)) return node.map((x) => inLanguage(x, lang));
  if (!node || typeof node !== "object") return node;
  if ("en" in node && "pt" in node) return node[lang];
  return Object.fromEntries(Object.entries(node).map(([k, x]) => [k, inLanguage(x, lang)]));
}
