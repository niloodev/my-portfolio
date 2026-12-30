"use client";
// One screen of the blog (/notes): the timeline, newest first, the pond with the name of the blog, and who writes it.
// Every post is in the server HTML with its day and its number, whatever the filter shows later.
import Image from "next/image";
import { useEffect, type ReactNode } from "react";
import { Heading, Link } from "@niloodev/frog-ui";
import { inline } from "@/components/content/Blocks";
import type { DesktopData } from "@/components/desktop/data";
import { Win } from "@/components/desktop/Win";
import { useWm } from "@/components/desktop/wm";
import { topInside } from "@/hooks/env";
import { KINDS, byMonth, dayLabel, monthLabel, number, type Entry, type NotesScreen, type PostKind } from "@/lib/notes";
import { KindIcon } from "./icons";
import { Pond } from "./Pond";

export type Filter = PostKind | "all";
export type BlogState = { filter: Filter; setFilter: (f: Filter) => void };

const Permalink = ({ id, children }: { id: string; children: ReactNode }) => (id ? <a href={`#${id}`}>{children}</a> : children);

function Post({ e, data, eager }: { e: Entry; data: DesktopData; eager: boolean }) {
  const { ui, page } = data;
  return (
    <li className="post" id={e.id} data-kind={e.kind} value={e.n}>
      <p className="post__when">
        {/* A note and a release have no page: their day is the link to them. */}
        <Permalink id={e.kind === "article" ? "" : e.id}>
          <time dateTime={e.iso}>{dayLabel(e.iso, page.lang)}</time>
          <span className="post__n">{number(e.n)}</span>
        </Permalink>
      </p>
      <span className="post__node">
        <KindIcon kind={e.kind} />
      </span>
      {e.kind === "article" ? (
        <article className="post__card post__card--article">
          {/* The title has the link, and covers the whole card. */}
          <Image className="post__cover" src={e.cover.src} width={e.cover.width} height={e.cover.height} alt="" unoptimized={e.cover.art} quality={90} sizes="(max-width: 700px) 100vw, 240px" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} />
          <div>
            <p className="post__kind">
              {ui.article} · {e.minutes} {ui.minRead}
            </p>
            <h3 className="post__title">
              <a href={e.href}>{e.title}</a>
            </h3>
            <p className="post__text">{e.text}</p>
          </div>
        </article>
      ) : e.kind === "ship" ? (
        <article className="post__card post__card--ship">
          <p className="post__kind">{ui.shipped}</p>
          <h3 className="post__name">
            <a href={e.href}>{e.title}</a>
          </h3>
          <p className="post__text" title={e.text}>
            {e.text}
          </p>
        </article>
      ) : (
        <article className="post__card post__card--note">
          <p className="post__kind">{ui.note}</p>
          <p className="post__text">{inline(e.text, e.id, ui.newTab)}</p>
        </article>
      )}
    </li>
  );
}

function Filters({ data, filter, setFilter }: { data: DesktopData } & BlogState) {
  const { ui, blog } = data;
  const count = (k: Filter) => (k === "all" ? blog!.length : blog!.filter((e) => e.kind === k).length);
  const names: Record<Filter, string> = { all: ui.all, article: ui.articles, note: ui.notes, ship: ui.shipped };
  return (
    <div className="log__bar" role="group" aria-label={ui.filter}>
      {(["all", ...KINDS] as Filter[]).map((k) => (
        <button key={k} type="button" className="kind" data-kind={k} aria-pressed={k === filter} disabled={!count(k) && k !== "all"} onClick={() => setFilter(k)}>
          {names[k]} <span className="kind__n">{count(k)}</span>
        </button>
      ))}
      <span className="log__order">{ui.newestFirst}</span>
    </div>
  );
}

/** The post of the address (/notes#some-note), brought into view inside the timeline. */
function useAnchor(entries: Entry[]) {
  const { on } = useWm();
  useEffect(() => {
    if (!on) return undefined;
    const go = () => {
      const post = entries.some((e) => `#${e.id}` === location.hash) ? document.getElementById(location.hash.slice(1)) : null;
      const body = post?.closest<HTMLElement>(".win__body");
      if (post && body) body.scrollTop = topInside(post, body) - body.clientHeight * 0.25;
    };
    const raf = requestAnimationFrame(go); // the windows have their height by then
    addEventListener("hashchange", go);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("hashchange", go);
    };
  }, [on, entries]);
}

export function NotesDesk({ screen, first, data, blog }: { screen: NotesScreen; first: boolean; data: DesktopData; blog: BlogState }) {
  const { page, ui, mirror, brandGrid } = data;
  const { id, entries, label } = screen;
  useAnchor(entries);
  const [line, ...about] = page.intro.flatMap((b) => (b.t === "p" ? [b.text] : []));
  const base = page.slug;
  return (
    // The pond comes first in the page, because it has the title; on the desk it is at the right (app/notes.css).
    <div className="desk desk--notes" data-fit="fill">
      <Win id={`${id}-pond`} title={ui.pondExe} order={1} flush className="win--pond">
        <div className="pond">
          <Pond symbol={brandGrid} />
          <div className="pond__title">
            <Heading level={first ? 1 : 2} id={`${id}-h`} className="pond__h" tabIndex={-1}>
              {page.h1}
              {first ? null : <span className="sr-only">, {label}</span>}
            </Heading>
            <p>{line}</p>
          </div>
          <span className="pond__hint" aria-hidden="true">
            {ui.clickWater}
          </span>
        </div>
      </Win>
      <Win id={`${id}-log`} title={ui.notesLog} order={0} lead flush className="win--log">
        <Filters data={data} {...blog} />
        <div className="log">
          {entries.length ? null : <p className="log__empty">{ui.notesEmpty}</p>}
          {byMonth(entries).map(({ month, entries: posts }) => (
            <section key={month} className="log__month">
              <h2 className="log__when" tabIndex={-1}>
                {monthLabel(month, page.lang)}
              </h2>
              <ol className="log__posts" reversed start={posts[0].n} role="list">
                {posts.map((e) => (
                  <Post key={e.id} e={e} data={data} eager={first && e === entries.find((x) => x.kind === "article")} />
                ))}
              </ol>
            </section>
          ))}
        </div>
      </Win>
      <Win
        id={`${id}-about`}
        title={ui.readmeFile}
        order={2}
        className="win--about"
        footer={
          <>
            <Link href={`${base}/feed.xml`}>
              {ui.feed}
            </Link>
            <Link href={mirror.slug} hrefLang={page.lang === "pt" ? "en" : "pt-BR"} lang={page.lang === "pt" ? "en" : "pt-BR"}>
              {ui.other}
            </Link>
            <Link href={`${base}.md`}>
              notes.md
            </Link>
          </>
        }
      >
        {about.map((t, i) => (
          <p key={i} className="p">
            {inline(t, `about${i}`, ui.newTab)}
          </p>
        ))}
        <dl className="stats">
          {KINDS.map((k) => (
            <div key={k} className="stat" data-kind={k}>
              <dt>{{ article: ui.articles, note: ui.notes, ship: ui.shipped }[k]}</dt>
              <dd>{data.blog!.filter((e) => e.kind === k).length}</dd>
            </div>
          ))}
        </dl>
      </Win>
    </div>
  );
}
