// Site constants. The canonical host is www (career-kb arquitetura.md §1).
export const SITE = {
  url: "https://www.niloo.dev",
  name: "niloo.dev",
  person: "Ezequiel Nilo",
  handle: "niloodev",
  email: "niloodev@gmail.com",
  github: "https://github.com/niloodev",
  npm: "https://www.npmjs.com/~niloodev",
  photo: "/ezequiel-nilo.webp",
} as const;

export type Lang = "en" | "pt";
export const LANGS: Lang[] = ["en", "pt"];
export const htmlLang = (lang: Lang) => (lang === "pt" ? "pt-BR" : "en");
export const ogLocale = (lang: Lang) => (lang === "pt" ? "pt_BR" : "en_US");

/** "/pt/work/x" -> "/work/x"; "/pt" -> "/". */
export const unPt = (slug: string) => slug.replace(/^\/pt(?=\/|$)/, "") || "/";
/** EN path -> the same page in a language. */
export const inLang = (enSlug: string, lang: Lang) => (lang === "pt" ? (enSlug === "/" ? "/pt" : `/pt${enSlug}`) : enSlug);
export const langOf = (slug: string): Lang => (slug === "/pt" || slug.startsWith("/pt/") ? "pt" : "en");
/** Absolute URL on the canonical host, never with a trailing slash (the home is the bare origin). */
export const abs = (path: string) => (path === "/" ? SITE.url : `${SITE.url}${path}`);
