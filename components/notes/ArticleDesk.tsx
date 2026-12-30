"use client";
// The desk of an article (/notes/<slug>): the text in one long window, and around it the contents, the pond that follows
// the reading, the figures and where to go next. The scroll itself lives in hooks/useReader.ts.
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { Button, ChevronLeftIcon, ChevronRightIcon, CopyIcon, Heading, Link, VisuallyHidden } from "@niloodev/frog-ui";
import { Blocks } from "@/components/content/Blocks";
import type { DesktopData } from "@/components/desktop/data";
import { Win } from "@/components/desktop/Win";
import { useWm } from "@/components/desktop/wm";
import { VisualBody } from "@/components/visuals/Visuals";
import { SMALL, matches, usePhone } from "@/hooks/env";
import type { Reader } from "@/hooks/useReader";
import type { Block } from "@/lib/content/types";
import { shortName } from "@/lib/desk/screens";
import { dayLabel } from "@/lib/notes";
import { SITE, unPt } from "@/lib/site";
import { Pond } from "./Pond";

type Figure = Extract<Block, { t: "figure" }>;
const plainClick = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
/** The number of a section, drawn by CSS: who takes the text of the page gets the title alone. */
const two = (n: number) => String(n).padStart(2, "0");

/** The pictures of the text. At rest it is a sheet of small ones; one that is opened takes the whole desk (□), and Esc gives it back. */
function Figures({ figures, at, show, data }: { figures: Figure[]; at: number; show: (i: number, e: MouseEvent<HTMLAnchorElement>) => void; data: DesktopData }) {
  const { st, api } = useWm();
  const { ui } = data;
  const [said, setSaid] = useState("");
  const open = st.max === "figures";
  const f = figures[at];
  const step = (by: number, e: MouseEvent | KeyboardEvent) => {
    const to = (at + by + figures.length) % figures.length;
    show(to, e as MouseEvent<HTMLAnchorElement>);
    setSaid(`${to + 1} ${ui.of} ${figures.length}. ${figures[to].caption}`);
  };
  return (
    <Win
      id="figures"
      title={ui.figuresDir}
      order={3}
      flush
      className="win--figures"
      onKeyDown={(e) => {
        const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!open || !by || figures.length < 2 || e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        step(by, e);
      }}
      footer={
        open && figures.length > 1 ? (
          <span className="pager">
            <Button size="sm" variant="ghost" aria-label={ui.prevFigure} onClick={(e) => step(-1, e)}>
              <ChevronLeftIcon size={14} /> {ui.prevPart}
            </Button>
            <span className="pager__count">
              {at + 1} {ui.of} {figures.length}
            </span>
            <Button size="sm" variant="ghost" aria-label={ui.nextFigure} onClick={(e) => step(1, e)}>
              {ui.nextPart} <ChevronRightIcon size={14} />
            </Button>
          </span>
        ) : null
      }
    >
      {open ? (
        <figure className="figbig">
          <a className="figbig__stage" href={f.src} onClick={(e) => plainClick(e) && (e.preventDefault(), api.max("figures"))}>
            <VisuallyHidden>{ui.shrink}: </VisuallyHidden>
            <Image key={f.src} src={f.src} width={f.width} height={f.height} alt={f.alt} sizes="100vw" quality={90} loading="eager" />
          </a>
          <figcaption>{f.caption}</figcaption>
        </figure>
      ) : (
        <div className="figs">
          <ul className="figs__list" role="list">
            {figures.map((x, i) => (
              <li key={i}>
                <a className="figs__thumb" href={x.src} onClick={(e) => show(i, e)}>
                  <VisuallyHidden>{ui.openFigure}: </VisuallyHidden>
                  <Image src={x.src} width={x.width} height={x.height} alt={x.alt} sizes="160px" quality={90} />
                </a>
              </li>
            ))}
          </ul>
          <p className="figs__hint">
            {ui.figures}: {figures.length}. {ui.figuresHint}
          </p>
        </div>
      )}
      <VisuallyHidden role="status">{said}</VisuallyHidden>
    </Win>
  );
}

function CopyLink({ ui }: { ui: DesktopData["ui"] }) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <Button
      size="sm"
      variant="ghost"
      className="next__copy"
      onClick={() =>
        navigator.clipboard?.writeText(location.href).then(
          () => {
            setDone(true);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setDone(false), 2000);
          },
          () => {}, // refused: the address bar still has it
        )
      }
    >
      <CopyIcon size={14} /> <span role="status">{done ? ui.copied : ui.copyLink}</span>
    </Button>
  );
}

export function ArticleDesk({ data, reader }: { data: DesktopData; reader: Reader }) {
  const { page, ui, visuals, mirror, brandGrid } = data;
  const post = data.post!; // Desktop only gives this desk to an article
  const { st, api } = useWm();
  const phone = usePhone();
  const { sections, cover, reading } = page;
  const file = unPt(page.slug).split("/").pop()!;
  const figures = [page.intro, ...sections.map((s) => s.blocks)].flat().filter((b): b is Figure => b.t === "figure");
  const [fig, setFig] = useState(0);
  const opener = useRef<HTMLElement | null>(null);
  const open = st.max === "figures";

  // The reader asks for the window of the article when a section is chosen from the task bar.
  const { closed, shade, max } = st;
  const { onShow } = reader;
  useEffect(
    () =>
      onShow(() => {
        if (closed.includes("post")) api.reopen("post");
        else if (shade.post) api.shade("post");
        else if (max && max !== "post") api.max(max);
        api.front("post");
      }),
    [onShow, api, closed, shade, max],
  );

  const show = (i: number, e: MouseEvent<HTMLAnchorElement>) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    // On a phone the desk is hardly bigger than the page: the file itself can be zoomed with the fingers.
    if (matches(SMALL)) {
      window.open(figures[i].src, "_blank", "noopener");
      return;
    }
    setFig(i);
    if (open) return;
    opener.current = e.currentTarget;
    if (closed.includes("figures")) api.reopen("figures");
    api.max("figures");
  };
  // The focus goes into the open figure, and back to the picture it came from.
  const was = useRef(false);
  useEffect(() => {
    if (open) document.querySelector<HTMLElement>(".figbig__stage")?.focus({ preventScroll: true });
    else if (was.current) {
      if (opener.current?.isConnected) opener.current.focus({ preventScroll: true });
      opener.current = null;
    }
    was.current = open;
  }, [open]);

  const blocks = (list: Block[], k: string) => <Blocks blocks={list} k={k} ui={ui} figure={{ number: (src) => figures.findIndex((f) => f.src === src) + 1, open: (src, e) => show(figures.findIndex((f) => f.src === src), e) }} />;
  const minutes = reading?.minutes ?? 1;
  const left = Math.max(1, Math.round(minutes * (1 - reader.read)));
  const base = page.lang === "pt" ? "/pt" : "";
  const other = page.lang === "pt" ? "en" : "pt-BR";

  return (
    <div className="desk desk--post" data-fit="fill">
      <div className="col">
        <Win
          id="contents"
          title={ui.contentsFile}
          order={1}
          flush
          className="win--contents"
          footer={
            <span className="contents__left">
              {left} {ui.minLeft}
            </span>
          }
        >
          <nav aria-label={ui.contents}>
            <ol className="contents" role="list">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    data-n={two(i + 1)}
                    aria-current={i === reader.at ? "true" : undefined}
                    onClick={(e) => {
                      if (!plainClick(e)) return;
                      e.preventDefault();
                      reader.goTo(i);
                    }}
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </Win>
        {/* Decoration that follows the text: on a phone, where one window has the screen, it would be an empty tab. */}
        {phone ? null : (
          <Win id="pond" title={ui.pondExe} order={2} flush fixedSize className="win--pond win--pond-small" footer={<span>{ui.pondHint}</span>}>
            <div className="pond">
              <Pond symbol={brandGrid} sections={sections.length} at={reader.at} />
            </div>
          </Win>
        )}
      </div>
      <div className="col col--post">
        <Win id="post" title={`${shortName(file)}.md`} order={0} lead flush className="win--post">
          <article className="read">
            {cover ? (
              // Pixel art takes the first multiple of its own size that covers the window, so every pixel is a whole square.
              <div className={"read__cover" + (cover.art ? " read__cover--art" : "")} style={cover.art ? { ["--art" as string]: `${cover.width / 4}px`, ["--ratio" as string]: cover.height / cover.width } : undefined}>
                <Image unoptimized={cover.art} quality={90} src={cover.src} width={cover.width} height={cover.height} alt={cover.alt} sizes="(max-width: 700px) 100vw, (max-width: 1199px) 70vw, 55vw" preload fetchPriority="high" />
              </div>
            ) : null}
            <div className="read__text">
              <p className="read__kind">{ui.article}</p>
              <Heading level={1} id="top-h" className="read__h1" tabIndex={-1}>
                {page.h1}
              </Heading>
              <p className="read__dek">{page.meta.dek}</p>
              <div className="read__by">
                <Image src={SITE.photo} width={72} height={72} sizes="36px" alt="" />
                <p>
                  <a href={`${base}/about`} rel="author">
                    {SITE.person}
                  </a>
                  <span>{ui.jobTitle}</span>
                </p>
                <p className="read__dates">
                  <time dateTime={post.published.iso}>{post.published.text}</time>
                  <span>
                    {minutes} {ui.minRead}
                    {post.updated ? (
                      <>
                        {" "}
                        · {ui.updated} <time dateTime={post.updated.iso}>{post.updated.iso.slice(0, 4) === post.published.iso.slice(0, 4) ? dayLabel(post.updated.iso, page.lang) : post.updated.text}</time>
                      </>
                    ) : null}
                  </span>
                </p>
              </div>
              {blocks(page.intro, "intro")}
              {sections.map((s, i) => (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
                  <h2 id={`${s.id}-h`} className="read__h2" data-n={two(i + 1)} tabIndex={-1}>
                    {s.title}
                  </h2>
                  {blocks(s.blocks, s.id)}
                  {visuals
                    .filter((v) => v.sec === s.id)
                    .map((v) => (
                      <div key={v.key} className="read__visual">
                        <VisualBody v={v} s={s} lang={page.lang} ui={ui} />
                      </div>
                    ))}
                </section>
              ))}
            </div>
          </article>
        </Win>
      </div>
      <div className="col">
        {figures.length ? <Figures figures={figures} at={fig} show={show} data={data} /> : null}
        <Win
          id="next"
          title="next.md"
          order={4}
          className="win--onward"
          footer={
            <>
              <Link href={mirror.slug} hrefLang={other} lang={other}>
                {ui.other}
              </Link>
              <Link href={`${page.slug}.md`}>
                {file.length > 16 ? "article" : file}.md
              </Link>
              <CopyLink ui={ui} />
            </>
          }
        >
          <div className="onward">
            {post.next ? (
              <a className="onward__card" data-kind="article" href={post.next.href}>
                <span className="onward__kind">{ui.nextArticle}</span>
                <span className="onward__title">{post.next.title}</span>
                <span className="onward__meta">
                  {dayLabel(post.next.iso, page.lang)} · {post.next.minutes} min
                </span>
              </a>
            ) : null}
            {post.project ? (
              <a className="onward__card" data-kind="ship" href={post.project.href}>
                <span className="onward__kind">{ui.relatedProject}</span>
                <span className="onward__title">{post.project.name}</span>
                <span className="onward__meta">{post.project.about}</span>
              </a>
            ) : null}
            <p className="onward__all">
              <Link href={`${base}/notes`}>{ui.allNotes}</Link>
            </p>
          </div>
        </Win>
      </div>
    </div>
  );
}
