// The words of an interactive piece as the career-kb hands them over (EN and PT in every leaf), and how to read one language of them.
import type { Lang } from "@/lib/site";
import type { T } from "./types";

export type Localized<W> = W extends string ? T : { [K in keyof W]: Localized<W[K]> };

export function inLanguage<W>(node: Localized<W>, lang: Lang): W;
export function inLanguage(node: unknown, lang: Lang): unknown {
  if (Array.isArray(node)) return node.map((x) => inLanguage(x, lang));
  if (!node || typeof node !== "object") return node;
  if ("en" in node && "pt" in node) return node[lang];
  return Object.fromEntries(Object.entries(node).map(([k, x]) => [k, inLanguage(x, lang)]));
}
