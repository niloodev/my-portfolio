// Metadata and JSON-LD of every page (career-kb: arquitetura.md §1 and §5, handoff-etapa2.md §3 and §4,
// baseline/schema.md §3). Server only: it reads the whole copy.
import type { Metadata } from "next";
import type { Dated } from "@/components/content/Blocks";
import { content, listing } from "@/lib/content";
import { blogIsOpen, bylineOf, timeline, withTimeline } from "@/lib/content/notes";
import type { Page } from "@/lib/content/types";
import { feedPath } from "@/lib/feed";
import { plain } from "@/lib/markdown";
import { isBlog, isPost } from "@/lib/notes";
import { galleryOf } from "@/lib/prints";
import { SITE, abs, formatDate, htmlLang, inLang, ogLocale, unPt, type Lang } from "@/lib/site";

export type PageKind = "home" | "about" | "index" | "case" | "project" | "blog" | "post";
export const pageKind = (page: Page): PageKind => {
  const s = unPt(page.slug);
  if (s === "/") return "home";
  if (s === "/about") return "about";
  if (s === "/work" || s === "/projects") return "index";
  if (isBlog(s)) return "blog";
  if (isPost(s)) return "post";
  return s.startsWith("/work/") ? "case" : "project";
};

/** Search engines and agents are told about every page but the blog before its first article (it opens empty). */
export const isListed = (page: Page) => pageKind(page) !== "blog" || blogIsOpen();

/** en, pt-BR and x-default (= the EN page), reciprocal and self-referencing, on the canonical host. */
export function alternates(page: Page) {
  const en = unPt(page.slug);
  return {
    canonical: abs(page.slug),
    languages: { en: abs(en), "pt-BR": abs(inLang(en, "pt")), "x-default": abs(en) },
  };
}

/** Path of the page's Open Graph image (one per page and language). */
export const ogImagePath = (page: Page) => `/og${page.lang === "pt" ? "/pt" : "/en"}${unPt(page.slug) === "/" ? "/home" : unPt(page.slug)}.png`;
export const OG_SIZE = { width: 1200, height: 630 };

/** Path of the page's Markdown mirror: /about.md, /pt/work/x.md; the homes are /index.md and /pt/index.md. */
export const mdPath = (page: Page) => (unPt(page.slug) === "/" ? `${page.slug === "/" ? "" : "/pt"}/index.md` : `${page.slug}.md`);

/** Changes the text of a Markdown document and leaves its code blocks as they are. */
const outsideCode = (md: string, change: (text: string) => string) => md.split(/(^```[\s\S]*?^```$)/m).map((part, i) => (i % 2 ? part : change(part))).join("");

/** An article opens with what its page shows around the text: the line under the title, who wrote it and when, and the cover. */
function postMd(page: Page) {
  const { cover, meta, md } = page;
  const head = [`# ${page.h1}`, `**${meta.dek}**`, bylineOf(page), ...(cover ? [`![${cover.alt}](${cover.src})`] : [])].join("\n\n");
  return outsideCode(md.replace(/^# .*$/m, () => head), (t) => t.replace(/^> !\s+/gm, "> "));
}

/** A page as a Markdown document for agents (/<page>.md and the MCP server's get_page): absolute links, canonical and mirror. */
export function markdownDoc(page: Page): string {
  const { canonical, languages } = alternates(page);
  const t = content.mcp[page.lang];
  const kind = pageKind(page);
  const md = kind === "blog" ? withTimeline(page).md : kind === "post" ? postMd(page) : page.md;
  return [
    outsideCode(md, (text) => text.replace(/\]\(\//g, `](${SITE.url}/`)),
    "",
    "---",
    `${t.canonical}: ${canonical}`,
    `${t.otherLang}: ${page.lang === "pt" ? languages.en : languages["pt-BR"]}`,
    "",
  ].join("\n");
}

export function metadataFor(page: Page): Metadata {
  const { meta } = page;
  const title = meta.og_title || meta.title;
  const description = meta.og_description || meta.description;
  const image = { url: ogImagePath(page), ...OG_SIZE, alt: meta.og_image_text || title };
  const kind = pageKind(page);
  const dated = (kind === "case" || kind === "post") && meta.published;
  return {
    // The copy's title already ends in "| Ezequiel Nilo" (or is the home's): no template.
    title: { absolute: meta.title },
    description: meta.description,
    alternates: { ...alternates(page), types: { "text/markdown": mdPath(page), ...(kind === "blog" || kind === "post" ? { "application/atom+xml": feedPath(page.lang) } : {}) } },
    // The covers of the blog may show large in search and in Discover.
    ...(!isListed(page) ? { robots: { index: false, follow: true } } : kind === "blog" || kind === "post" ? { robots: { index: true, follow: true, googleBot: { "max-image-preview": "large" as const } } } : {}),
    openGraph: {
      type: kind === "case" || kind === "post" ? "article" : kind === "about" ? "profile" : "website",
      url: abs(page.slug),
      siteName: SITE.name,
      title,
      description,
      locale: ogLocale(page.lang),
      alternateLocale: [ogLocale(page.lang === "pt" ? "en" : "pt")],
      images: [image],
      ...(dated
        ? { publishedTime: meta.published, modifiedTime: modified(page), authors: [abs("/about")], ...(meta.tags ? { tags: list(meta.tags) } : {}) }
        : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

// ---------------------------------------------------------------- JSON-LD
const ID = {
  website: `${SITE.url}/#website`,
  person: `${SITE.url}/#person`,
};
const personRef = { "@type": "Person", "@id": ID.person, name: SITE.person, url: SITE.url };
/** The day of the last real change. An article says it itself (`updated`, the day in its byline); the blog changes with its posts. */
export function modified(page: Page): string {
  if (isPost(page.slug)) return page.meta.updated || page.meta.published!; // the build refuses an article without a day
  if (isBlog(page.slug)) return timeline(page.lang)[0]?.iso || page.lastmod;
  return page.meta.published && page.meta.published > page.lastmod ? page.meta.published : page.lastmod;
}
const list = (s?: string) => (s ? s.split(/\s*[,;]\s*/).filter(Boolean) : []);
/** "Name (https://url); Other (https://url)" -> organizations. */
const orgs = (s?: string) =>
  (s || "").split(/\s*;\s*/).filter(Boolean).map((x) => {
    const m = x.match(/^(.*?)\s*\((https?:\/\/[^)]+)\)$/);
    return m ? { "@type": "Organization", name: m[1], url: m[2] } : { "@type": "Organization", name: x };
  });
/** A short name of a page (breadcrumbs, schema names): its H1 before the colon, and the whole title of an article. */
export const pageShortName = (page: Page) => (isPost(page.slug) ? plain(page.h1) : plain(page.h1).split(":")[0].trim());

const ui = (lang: Lang) => content.ui[lang];

function breadcrumb(page: Page) {
  const lang = page.lang;
  const s = unPt(page.slug);
  const home = { name: ui(lang).home, url: abs(inLang("/", lang)) };
  const items = [home];
  if (s === "/about") items.push({ name: ui(lang).about, url: abs(page.slug) });
  else {
    const kind = s.split("/")[1] as "work" | "projects" | "notes";
    items.push({ name: kind === "notes" ? pageShortName(content.pages[inLang("/notes", lang)]) : ui(lang)[kind], url: abs(inLang(`/${kind}`, lang)) });
    if (s.split("/").length > 2) items.push({ name: pageShortName(page), url: abs(page.slug) });
  }
  return {
    "@type": "BreadcrumbList",
    "@id": `${abs(page.slug)}#breadcrumb`,
    itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: x.url })),
  };
}

/** The full Person: only on the home and on /about (the Google does not follow @id across pages). */
function person(lang: Lang) {
  const about = content.pages[inLang("/about", lang)];
  const opening = about.intro.find((b) => b.t === "p");
  return {
    "@type": "Person",
    "@id": ID.person,
    name: SITE.person,
    alternateName: [SITE.handle, "niloo"],
    url: SITE.url,
    image: abs(SITE.photo),
    jobTitle: "Senior Fullstack Software Developer",
    description: opening && opening.t === "p" ? plain(opening.text) : undefined,
    email: `mailto:${SITE.email}`,
    worksFor: [
      { "@type": "Organization", name: "Prezensa", url: "https://prezensa.com.br" },
      { "@type": "Organization", name: "Cheesecake Labs", url: "https://cheesecakelabs.com" },
    ],
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "Universidade Paulista (UNIP)" },
      { "@type": "EducationalOrganization", name: "ETEC" },
    ],
    address: { "@type": "PostalAddress", addressLocality: "São Paulo", addressRegion: "SP", addressCountry: "BR" },
    knowsLanguage: ["pt-BR", "en"],
    knowsAbout: [
      "Model Context Protocol", "AI agents", "Micro-frontends", "Flutter", "React", "Next.js",
      "Angular", "Spring Boot", "Node.js", "TypeScript", "WordPress", "AWS",
    ],
    sameAs: [SITE.github, SITE.npm],
  };
}

function website() {
  return {
    "@type": "WebSite",
    "@id": ID.website,
    url: SITE.url,
    name: SITE.name,
    alternateName: `${SITE.person} (${SITE.handle})`,
    inLanguage: ["en", "pt-BR"],
    publisher: { "@id": ID.person },
  };
}

// Installable apps get a SoftwareApplication beside their code (no offers or ratings: none exist).
const APP_CATEGORY: Record<string, string> = {
  "/projects/frog-devland": "DeveloperApplication",
  "/projects/vee": "MultimediaApplication",
};

export function jsonLd(page: Page) {
  const url = abs(page.slug);
  const inLanguage = htmlLang(page.lang);
  const kind = pageKind(page);
  const { meta } = page;
  const image = abs(ogImagePath(page));
  const graph: Record<string, unknown>[] = [];

  if (kind === "home") {
    graph.push(website(), person(page.lang), {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: meta.title,
      description: meta.description,
      inLanguage,
      isPartOf: { "@id": ID.website },
      about: { "@id": ID.person },
      primaryImageOfPage: image,
      dateModified: modified(page),
    });
  } else if (kind === "about") {
    graph.push(person(page.lang), {
      "@type": "ProfilePage",
      "@id": `${url}#profilepage`,
      url,
      name: plain(page.h1),
      description: meta.description,
      inLanguage,
      isPartOf: { "@id": ID.website },
      mainEntity: { "@id": ID.person },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      dateModified: modified(page),
    }, breadcrumb(page));
  } else if (kind === "index") {
    const k = unPt(page.slug).slice(1) as "work" | "projects";
    graph.push({
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      url,
      name: plain(page.h1),
      description: meta.description,
      inLanguage,
      isPartOf: { "@id": ID.website },
      author: personRef,
      breadcrumb: { "@id": `${url}#breadcrumb` },
      dateModified: modified(page),
      mainEntity: {
        "@type": "ItemList",
        itemListElement: listing(page.lang, k).map((x, i) => ({ "@type": "ListItem", position: i + 1, url: abs(x.slug), name: x.short })),
      },
    }, breadcrumb(page));
  } else if (kind === "case") {
    graph.push({
      "@type": "Article",
      "@id": `${url}#article`,
      headline: plain(page.h1).slice(0, 110),
      description: meta.description,
      url,
      mainEntityOfPage: url,
      inLanguage,
      image,
      datePublished: meta.published,
      dateModified: modified(page),
      author: personRef,
      publisher: personRef,
      isPartOf: { "@id": ID.website },
      about: list(meta.about).map((name) => ({ "@type": "Thing", name })),
      mentions: orgs(meta.mentions),
      breadcrumb: { "@id": `${url}#breadcrumb` },
    }, breadcrumb(page));
  } else if (kind === "blog") {
    graph.push({
      "@type": "Blog",
      "@id": `${url}#blog`,
      url,
      name: plain(page.h1),
      description: meta.description,
      inLanguage,
      isPartOf: { "@id": ID.website },
      author: personRef,
      publisher: personRef,
      breadcrumb: { "@id": `${url}#breadcrumb` },
      dateModified: modified(page),
      blogPost: timeline(page.lang).flatMap((e) =>
        e.kind === "article"
          ? [{ "@type": "BlogPosting", "@id": `${abs(e.href)}#article`, headline: e.title.slice(0, 110), description: e.text, url: abs(e.href), datePublished: e.iso, image: abs(e.cover.src), author: personRef }]
          : [],
      ),
    }, breadcrumb(page));
  } else if (kind === "post") {
    const blog = content.pages[inLang("/notes", page.lang)];
    const { cover, reading } = page;
    const project = meta.project && content.pages[inLang(meta.project, page.lang)];
    graph.push({
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: plain(page.h1).slice(0, 110),
      alternativeHeadline: meta.dek,
      description: meta.description,
      url,
      mainEntityOfPage: url,
      inLanguage,
      image: cover && { "@type": "ImageObject", url: abs(cover.src), width: cover.width, height: cover.height, caption: cover.alt },
      datePublished: meta.published,
      dateModified: modified(page),
      author: { ...personRef, jobTitle: "Senior Fullstack Software Developer" },
      publisher: personRef,
      isPartOf: { "@type": "Blog", "@id": `${abs(blog.slug)}#blog`, name: plain(blog.h1), url: abs(blog.slug) },
      wordCount: reading?.words,
      timeRequired: reading && `PT${reading.minutes}M`,
      ...(meta.tags ? { keywords: list(meta.tags), about: list(meta.tags).map((name) => ({ "@type": "Thing", name })) } : {}),
      mentions: project ? [{ "@type": "SoftwareSourceCode", "@id": `${abs(project.slug)}#code`, name: pageShortName(project), url: abs(project.slug) }] : undefined,
      breadcrumb: { "@id": `${url}#breadcrumb` },
    }, breadcrumb(page));
  } else {
    const repos = list(meta.code_repository);
    // The screenshots of the gallery, each with its caption and the day it was taken.
    const shots = galleryOf(page);
    const screenshots = shots?.shots.map((s) => ({
      "@type": "ImageObject",
      contentUrl: abs(s.src),
      caption: s.caption,
      width: s.width,
      height: s.height,
      dateCreated: shots.captured.iso,
    }));
    const code = {
      "@type": "SoftwareSourceCode",
      "@id": `${url}#code`,
      name: pageShortName(page),
      description: meta.description,
      url,
      programmingLanguage: list(meta.programming_language),
      license: meta.license,
      author: personRef,
      image: screenshots ? [image, ...screenshots] : image,
      ...(repos.length > 1
        ? { hasPart: repos.map((r) => ({ "@type": "SoftwareSourceCode", name: r.split("/").pop(), codeRepository: r })) }
        : { codeRepository: repos[0] }),
      sameAs: list(meta.same_as).length ? list(meta.same_as) : undefined,
    };
    // The page about the project carries the page's dates (the code itself is older than the page).
    graph.push({
      "@type": "ItemPage",
      "@id": `${url}#webpage`,
      url,
      name: plain(page.h1),
      description: meta.description,
      inLanguage,
      isPartOf: { "@id": ID.website },
      mainEntity: { "@id": `${url}#code` },
      author: personRef,
      datePublished: meta.published,
      dateModified: modified(page),
      breadcrumb: { "@id": `${url}#breadcrumb` },
    }, code);
    const category = APP_CATEGORY[unPt(page.slug)];
    if (category && meta.download_url) {
      graph.push({
        "@type": "SoftwareApplication",
        "@id": `${url}#app`,
        name: pageShortName(page),
        url,
        applicationCategory: category,
        operatingSystem: meta.operating_system,
        downloadUrl: meta.download_url,
        screenshot: screenshots,
        isBasedOn: { "@id": `${url}#code` },
        author: personRef,
      });
    }
    graph.push(breadcrumb(page));
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped (Next's JSON-LD guide). */
export const ldScript = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export const isCaseOrProject = (page: Page) => ["case", "project"].includes(pageKind(page));

/** The visible publication date of a case or project (the same day as datePublished). */
export const datedOf = (page: Page): Dated | undefined =>
  isCaseOrProject(page) && page.meta.published ? { iso: page.meta.published, text: formatDate(page.meta.published, page.lang) } : undefined;

/** Metadata shared by every page (set by both root layouts). */
export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  authors: [{ name: SITE.person, url: SITE.url }],
  creator: SITE.person,
  publisher: SITE.person,
  formatDetection: { telephone: false, email: false, address: false },
};
