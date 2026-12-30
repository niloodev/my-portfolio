"use client";
// The desks: how a screen's sections become windows. Ported from design/prototype/app.js
// (DocWin, PartsDesk, ReviewWins, ShowcaseCols, NextWin, SectionDesk, HeroDesk).
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { Button, ChevronLeftIcon, ChevronRightIcon, FileIcon, Heading, Link, type TerminalLine } from "@niloodev/frog-ui";
import { Blocks, Entry, MailField, Para, Quote, inline } from "@/components/content/Blocks";
import { SceneWin } from "@/components/visuals/Scene";
import { SimWin } from "@/components/visuals/Sim";
import { VisualBody } from "@/components/visuals/Visuals";
import { useHydrated, usePhone } from "@/hooks/env";
import type { Ui } from "@/lib/content/types";
import {
  LOGO, OPENING, VW, baseTitle, colsStyle, fileName, packColumns, projItems, shortName, visualHash,
  type DeskSection, type PageVisual, type Screen,
} from "@/lib/desk/screens";
import { factItems, hasEntries, hasMail, isEntry, links, metaFields, parts, plain, slugify, weight } from "@/lib/markdown";
import { SITE, unPt } from "@/lib/site";
import type { DesktopData } from "./data";
import { Gallery } from "./Gallery";
import { Install } from "./Install";
import { Shell } from "./Shell";
import { Viewer, Win } from "./Win";
import { useWm } from "./wm";

/** Below this part of the average weight, a third column is too narrow to read. */
const SLIVER = 0.4;
/** The commands need the width that their few words do not ask for. */
const INSTALL_W = 1500;

const sectionHead = (s: DeskSection) => (
  <Heading level={2} size="md" className="h2" id={`${s.id}-h`} tabIndex={-1}>
    {baseTitle(s.title)}
  </Heading>
);

function VisualWin({ v, s, data, order }: { v: PageVisual; s: DeskSection; data: DesktopData; order: number }) {
  if (v.kind === "sim") return <SimWin v={v} id={`${s.id}-${v.key}`} order={order} lang={data.page.lang} />;
  if (v.kind === "scene") return <SceneWin v={v} id={`${s.id}-${v.key}`} order={order} lang={data.page.lang} />;
  return (
    <Win id={`${s.id}-${v.key}`} title={v.file} order={order} flush={v.kind === "article"} className={"win--vis win--vis-" + v.kind}>
      <VisualBody v={v} s={s} article={data.article} lang={data.page.lang} ui={data.ui} />
    </Win>
  );
}

function DocWin({ s, ui, order, folder, wide, lead }: { s: DeskSection; ui: Ui; order: number; folder?: boolean; wide?: boolean; lead?: boolean }) {
  const title = folder ? `${shortName(s.id)}/` : `${shortName(s.id)}.md`;
  return (
    <Win id={s.id} title={title} order={order} lead={lead ?? order === 0} className={wide ? "win--wide" : ""}>
      {sectionHead(s)}
      {s.kind === "install" ? <Install blocks={s.blocks} k={s.id} ui={ui} /> : <Blocks blocks={s.blocks} k={s.id} ui={ui} />}
    </Win>
  );
}

/** A long section (What I did, Technical decisions): a folder of decisions and the open one as a document. */
function PartsDesk({ s, data }: { s: DeskSection; data: DesktopData }) {
  const { api, refit } = useWm();
  const hydrated = useHydrated();
  const phone = usePhone();
  const { ui } = data;
  const ps = parts(s.blocks);
  const lead = ps[0].title ? null : ps[0];
  const items = ps.filter((p) => p.title);
  const [sel, setSel] = useState(0);
  const open = (i: number) => {
    setSel(i);
    api.front(`${s.id}-doc`);
    requestAnimationFrame(() => {
      const b = document.querySelector<HTMLElement>(`[data-win="${s.id}-doc"] .win__body`);
      if (b) b.scrollTop = 0;
      refit();
    });
  };
  const pager = (
    <span className="pager">
      <Button size="sm" variant="ghost" disabled={sel === 0} onClick={() => open(sel - 1)}>
        <ChevronLeftIcon size={14} /> {ui.prevPart}
      </Button>
      <span className="pager__count">
        {sel + 1} {ui.of} {items.length}
      </span>
      <Button size="sm" variant="ghost" disabled={sel === items.length - 1} onClick={() => open(sel + 1)}>
        {ui.nextPart} <ChevronRightIcon size={14} />
      </Button>
    </span>
  );
  // Before hydration (and without JS) every decision and every visual is in the page; afterwards only the open one.
  const closed = (i: number) => hydrated && i !== sel;
  return (
    <>
      <div className="col col--folder">
        <Win id={`${s.id}-folder`} title={`${shortName(s.id)}/`} order={0}>
          {sectionHead(s)}
          {lead && <Blocks blocks={lead.blocks} k={`${s.id}l`} ui={ui} />}
          <ul className="tree" role="list">
            {items.map((p, i) => {
              const vis = s.vis.find((v) => v.part === i + 1);
              return (
                <li key={i}>
                  <button type="button" className={"tree__item" + (i === sel ? " is-on" : "")} aria-current={i === sel ? "true" : undefined} onClick={() => open(i)}>
                    <FileIcon size={16} className="tree__icon" />
                    <span>{p.title}</span>
                    {vis ? <span className="tree__vis">{vis.file}</span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </Win>
        {/* A simulator belongs to the whole section, so it stays beside every decision. */}
        {s.vis
          .filter((v) => v.kind === "sim")
          .map((v) => (
            <VisualWin key={v.key} v={v} s={s} data={data} order={3} />
          ))}
      </div>
      <div className="col col--doc">
        <Win id={`${s.id}-doc`} title={`${shortName(s.id)}/${String(sel + 1).padStart(2, "0")}.md`} order={1} lead footer={pager}>
          <div className="parts-doc">
            {items.map((p, i) => (
              <article key={i} className={i === sel ? "is-on" : ""} aria-hidden={closed(i) ? "true" : undefined} inert={closed(i) || undefined}>
                {/* On a phone the folder, with the title of the section, is behind this window. */}
                <h3 className="h3 h3--win" aria-level={phone ? 2 : undefined}>
                  {p.title}
                </h3>
                <Blocks blocks={p.blocks} k={`${s.id}${i}`} ui={ui} />
              </article>
            ))}
          </div>
        </Win>
        {s.vis
          .filter((v) => v.kind !== "sim" && (!hydrated || !v.part || v.part === sel + 1))
          .map((v, i) => (
            <VisualWin key={v.key} v={v} s={s} data={data} order={2 + i} />
          ))}
      </div>
    </>
  );
}

function ReviewWins({ s, ui, stagger }: { s: DeskSection; ui: Ui; stagger: boolean }) {
  const quotes = s.blocks.filter((b) => b.t === "quote");
  const rest = s.blocks.filter((b) => b.t !== "quote");
  const wins = quotes.map((q, i) => {
    const who = plain(q.lines.find((l) => /^\*\*/.test(l)) || "").split(/[,(]/)[0].trim();
    return (
      <Win key={i} id={`${s.id}-${i}`} title={`reviews/${slugify(who.split(" ")[0] || `review-${i + 1}`)}.txt`} order={i} lead={i === 0}>
        {i === 0 ? sectionHead(s) : null}
        <Quote lines={q.lines} k={`${s.id}q${i}`} nt={ui.newTab} />
        {i === quotes.length - 1 && rest.length ? <Blocks blocks={rest} k={`${s.id}r`} ui={ui} /> : null}
      </Win>
    );
  });
  if (!stagger) return <div className="col">{wins}</div>;
  return (
    <>
      <div className="col">{wins.filter((_, i) => i % 2 === 0)}</div>
      <div className="col" style={{ ["--i" as string]: 1 }}>
        {wins.filter((_, i) => i % 2 === 1)}
      </div>
    </>
  );
}

function ShowcaseCols({ s, data, lead, head }: { s: DeskSection; data: DesktopData; lead?: ReactNode; head?: ReactNode }) {
  const ul = projItems(s.blocks)!; // a showcase section is one that has this list (kindOf)
  const others = s.blocks.filter((b) => b !== ul);
  const shots = ul.items.map((it, i) => {
    const l = links(it)[0];
    const cover = l && data.covers[unPt(l.url)];
    return cover ? (
      <Viewer key={i} {...cover} id={`${s.id}-v${i}`} name={`${fileName(l.url)}.webp`} text={inline(it, `${s.id}p${i}`, data.ui.newTab)} order={i + 1} />
    ) : (
      <Win key={i} id={`${s.id}-v${i}`} title={l ? `${fileName(l.url)}.md` : "readme.md"} order={i + 1}>
        <p className="p">{inline(it, `${s.id}p${i}`, data.ui.newTab)}</p>
      </Win>
    );
  });
  const half = Math.ceil(shots.length / 2);
  return (
    <>
      <div className="col col--lead">
        <Win id={`${s.id}-lead`} title={`${shortName(s.id)}/`} order={0} lead>
          {head || sectionHead(s)}
          {lead}
          <Blocks blocks={others} k={`${s.id}o`} ui={data.ui} />
        </Win>
      </div>
      <div className="col" style={{ ["--i" as string]: 1 }}>
        {shots.slice(0, half)}
      </div>
      <div className="col" style={{ ["--i" as string]: 2 }}>
        {shots.slice(half)}
      </div>
    </>
  );
}

/** The last screen of a case or project ends with a way out: the related pages, the next one and the email. */
function NextWin({ data, order, related, quiet }: { data: DesktopData; order: number; related?: DeskSection; /** Another window of the desk has the main button. */ quiet?: boolean }) {
  const { ui, next } = data;
  if (!next) return null;
  return (
    <Win id="next" title="next.md" order={order} className="win--next">
      {related ? (
        <>
          <p className="next__label">{related.title}</p>
          <Blocks blocks={related.blocks} k="rel" ui={ui} />
        </>
      ) : null}
      <p className="next__label">{next.kind === "projects" ? ui.nextProject : ui.nextCase}</p>
      <Button variant={quiet ? "outline" : "primary"} href={next.slug} className="next__go">
        {next.short} <ChevronRightIcon size={14} />
      </Button>
      <p className="next__label next__label--talk">{ui.talk}</p>
      <MailField ui={ui} value={SITE.email} />
    </Win>
  );
}

export function SectionDesk({ sc: screen, data, last }: { sc: Screen; data: DesktopData; last: boolean }) {
  const { ui } = data;
  const next = last && data.next ? data.next : null;
  let sc = screen;
  const related = next ? sc.secs.find((x) => x.intoNext) : undefined;
  const nextCol = next ? (
    <div className="col col--next" style={{ ["--i" as string]: 2 }}>
      <NextWin data={data} order={sc.secs.length} related={related} quiet={sc.secs.some((x) => x.kind === "install")} />
    </div>
  ) : null;
  if (related) sc = { ...sc, secs: sc.secs.filter((x) => x !== related) };
  if (sc.secs.length === 1 && !next && (!sc.secs[0].vis.length || sc.secs[0].kind === "parts")) {
    const s = sc.secs[0];
    if (s.kind === "parts")
      return (
        <div className="desk desk--parts">
          <PartsDesk s={s} data={data} />
        </div>
      );
    if (s.kind === "reviews")
      return (
        <div className="desk desk--cols desk--two">
          <ReviewWins s={s} ui={ui} stagger />
        </div>
      );
    if (s.kind === "showcase")
      return (
        <div className="desk desk--showcase">
          <ShowcaseCols s={s} data={data} />
        </div>
      );
    return (
      <div className="desk desk--cols desk--one">
        <div className="col">
          <DocWin s={s} ui={ui} order={0} folder={s.kind === "folder"} wide={s.w > 2000 || !!s.part} />
        </div>
      </div>
    );
  }
  const mailAt = sc.secs.findIndex((s) => hasMail(s.blocks));
  // Sections and their visuals are laid out together; a visual sits right after the section it proves.
  type Item = { id: string; s: DeskSection; v?: PageVisual; w: number };
  const items: Item[] = sc.secs.flatMap((s) => [
    { id: s.id, s, w: s.kind === "install" ? INSTALL_W : s.w - s.vis.reduce((a, v) => a + VW[v.kind], 0) },
    ...s.vis.map((v) => ({ id: `${s.id}-${v.key}`, s, v, w: VW[v.kind] })),
  ]);
  // A short section beside two heavy windows would be a sliver with a cut title: it goes under one of them.
  const avg = items.reduce((a, x) => a + x.w, 0) / items.length;
  const sliver = items.length === 3 && Math.min(...items.map((x) => x.w)) < SLIVER * avg;
  const cols = packColumns(items, next || sliver ? 2 : 3);
  const ws = cols.map((c) => c.reduce((a, x) => a + x.w, 0));
  return (
    <div className="desk desk--cols" style={colsStyle(next ? [...ws, 700] : ws)}>
      {cols.map((c, ci) =>
        c.length === 1 && !c[0].v && c[0].s.kind === "reviews" ? (
          <ReviewWins key={c[0].id} s={c[0].s} ui={ui} stagger={false} />
        ) : (
          <div key={c[0].id} className="col" style={{ ["--i" as string]: ci }}>
            {c.map((x) => {
              const i = sc.secs.indexOf(x.s);
              return x.v ? (
                // On a phone the windows are tabs in this order: the figure comes before the way out to the article.
                <VisualWin key={x.id} v={x.v} s={x.s} data={data} order={i + (x.v.kind === "article" ? 2 : 1)} />
              ) : (
                <DocWin key={x.id} s={x.s} ui={ui} order={i} lead={mailAt >= 0 ? i === mailAt : i === 0} folder={x.s.kind === "folder"} />
              );
            })}
          </div>
        ),
      )}
      {nextCol}
    </div>
  );
}

export function HeroDesk({ sc, data, seed }: { sc: Screen; data: DesktopData; seed: TerminalLine[] }) {
  const { page, ui, date } = data;
  const en = unPt(page.slug);
  const home = en === "/";
  const m = page.h1.match(/^(.*?) \((.*?)\), (.*)$/);
  const isAbout = en === "/about";
  const index = (/^\/(work|projects)$/.exec(en) || [])[1];
  const meta = page.intro.find((b) => b.t === "p" && metaFields(b.text));
  // Quick facts (About) go to a properties window at the side, the same mold as the cases.
  const factsAt = page.intro.findIndex((b) => b.t === "ul" && factItems(b.items));
  const facts = factsAt >= 0 ? page.intro[factsAt] : null;
  const prev = page.intro[factsAt - 1];
  const factsHead = facts && prev?.t === "p" && /^\*\*[^*]+\*\*$/.test(prev.text) ? prev : null;
  const body = page.intro.filter((b) => b !== meta && b !== facts && b !== factsHead);
  const shell = home || index === "work";
  const title = home ? "whoami.txt" : `${shortName(fileName(page.slug))}.md`;
  const h1 = m ? (
    <Heading level={1} color="accent" glow className="h1 h1--split" tabIndex={-1}>
      <span className="h1__name">{m[1]}</span>
      <span className="h1__handle"> ({m[2]})</span>
      <span className="sr-only">,</span> <br />
      <span className="h1__role">{m[3]}</span>
    </Heading>
  ) : (
    <Heading level={1} size="lg" cursor={!shell} className="h1" tabIndex={-1}>
      {page.h1}
    </Heading>
  );
  const lead = (
    <Win key="hero" id="hero" title={title} order={0} lead className={"win--who" + (home ? " win--home" : "")}>
      {h1}
      <div className="hero__body">
        <Blocks blocks={body} k="intro" ui={ui} date={date} />
      </div>
    </Win>
  );

  if (index === "projects") {
    const shots = Object.entries(data.covers).map(([slug, cover], i) => (
      <Viewer
        key={slug}
        {...cover}
        id={`shot-${i}`}
        name={`${fileName(slug)}.webp`}
        caption={
          <>
            <Link href={cover.href}>{fileName(slug)}</Link>: {cover.about}
          </>
        }
        order={i + 1}
      />
    ));
    return (
      <div className="desk desk--showcase desk--covers">
        <div className="col col--lead">
          {lead}
          {shots[0]}
        </div>
        <div className="col" style={{ ["--i" as string]: 1 }}>
          {shots.slice(1, 3)}
        </div>
        <div className="col" style={{ ["--i" as string]: 2 }}>
          {shots.slice(3)}
        </div>
      </div>
    );
  }

  // Side column: photo, image, properties, featured cases, terminal. Joined sections go to the lighter column.
  const side: ReactNode[] = [];
  let sideW = 0;
  if (isAbout) {
    side.push(
      <Win key="photo" id="photo" title={ui.photo} order={1} flush fixedSize className="win--viewer win--photo">
        <Image className="viewer__img viewer__img--square" src={SITE.photo} width={512} height={512} sizes="320px" alt="Ezequiel Nilo (niloodev)" preload />
      </Win>,
    );
    sideW += 900;
  }
  if (data.gallery) {
    const scene = data.visuals.find((v) => v.kind === "scene");
    const action = scene ? <Link href={`#${visualHash(scene)}`}>{scene.labels.open[page.lang]}</Link> : null;
    side.push(<Gallery key="shots" id="shots" set={data.gallery} order={1} action={action} />);
    sideW += 1000;
  }
  // A project without screens opens with a recorded session in the place of the prints.
  const opening = data.visuals.find((v) => v.sec === OPENING);
  if (opening) {
    side.push(
      <Win key="opening" id={opening.key} title={opening.file} order={1} className={"win--vis win--vis-" + opening.kind}>
        <VisualBody v={opening} lang={page.lang} ui={ui} />
      </Win>,
    );
    sideW += VW[opening.kind];
  }
  if (en === LOGO.slug) {
    side.push(<Viewer key="img" id="img" src={LOGO.src} width={LOGO.width} height={LOGO.height} alt={ui.logoOf.replace("{name}", LOGO.name)} fit="contain" name={`${fileName(page.slug)}.png`} order={1} />);
    sideW += 400;
  }
  if (home) {
    // The home leads with the work (AI agents and MCP first); frog-ui is featured only in Projects.
    const fw = page.sections.find((x) => hasEntries(x.blocks));
    const entries: [string, string][] = [];
    if (fw)
      fw.blocks.forEach((b, i) => {
        const nextB = fw.blocks[i + 1];
        if (entries.length < 2 && isEntry(fw.blocks, i) && b.t === "h3" && nextB?.t === "p") entries.push([b.text, nextB.text]);
      });
    side.push(
      <Win key="featured" id="featured" title={ui.featuredDir} order={1} className="win--featured" footer={<Link href={`#${fw?.id || ""}`}>{ui.allFeatured}</Link>}>
        <div className="files files--tight">
          {entries.map(([h, b], i) => (
            <Entry key={i} k={`fe${i}`} head={h} body={b} compact nt={ui.newTab} />
          ))}
        </div>
      </Win>,
    );
    sideW += 900;
  }
  if (meta && meta.t === "p") {
    side.push(
      <Win key="props" id="props" title={ui.props} order={2} className="win--props">
        <Para text={meta.text} k="meta" ui={ui} date={date} />
      </Win>,
    );
    sideW += (metaFields(meta.text)?.length ?? 0) * 180;
  }
  if (facts && facts.t === "ul") {
    side.push(
      <Win key="facts" id="facts" title={factsHead && factsHead.t === "p" ? plain(factsHead.text) : ui.props} order={2} className="win--props">
        <Blocks blocks={[facts]} k="facts" ui={ui} />
      </Win>,
    );
    sideW += facts.items.length * 180;
  }
  const shellWin = shell ? <Shell key="shell" id="shell" data={data} order={2} seed={seed} className={home ? "win--shell" : ""} /> : null;
  if (shell && !home) {
    side.push(shellWin);
    sideW += 700;
  }
  const main: ReactNode[] = home ? [lead, shellWin] : [lead];
  let mainW = weight(body);
  sc.secs.forEach((s, i) => {
    const win = <DocWin key={s.id} s={s} ui={ui} order={3 + i} folder={s.kind === "folder"} />;
    if (side.length && sideW < mainW) {
      side.push(win);
      sideW += s.w;
    } else {
      main.push(win);
      mainW += s.w;
    }
  });
  if (!side.length)
    return (
      <div className="desk desk--cols desk--one">
        <div className="col">{main}</div>
      </div>
    );
  return (
    <div className={"desk desk--cols desk--hero" + (home ? " desk--home" : "")} style={home ? undefined : colsStyle([mainW, sideW])}>
      <div className="col">{main}</div>
      <div className="col" style={{ ["--i" as string]: 1 }}>
        {side}
      </div>
    </div>
  );
}
