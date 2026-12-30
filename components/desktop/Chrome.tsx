"use client";
// The chrome around the desk: the menu bar (pages), the task bar (screens of this page) and the desktop
// icons (home only). Ported from design/prototype/app.js (Clock, MenuBar, TaskBar, DesktopIcons).
import { useEffect, useState } from "react";
import {
  ArrowDownIcon, ArrowUpIcon, Breadcrumb, Button, ChevronDownIcon, ChevronRightIcon, ChevronUpIcon, ClockIcon,
  DropdownMenu, ExternalLinkIcon, FileIcon, FolderIcon, IconButton, InboxIcon, MenuIcon, PlayIcon, UserIcon, XIcon,
  type MenuEntry,
} from "@niloodev/frog-ui";
import type { Ui } from "@/lib/content/types";
import { isExternal } from "@/lib/markdown";
import { SITE, htmlLang, unPt, type Lang } from "@/lib/site";
import type { TaskScreen } from "@/lib/desk/screens";
import type { DesktopData } from "./data";

export type Where = "home" | "work" | "projects" | "notes" | "about";
export const whereOf = (slug: string): Where => {
  const s = unPt(slug);
  return s === "/" ? "home" : s === "/about" ? "about" : s.startsWith("/work") ? "work" : /^\/notes(\/|$)/.test(s) ? "notes" : "projects";
};

/** São Paulo time; rendered after mount (a build-time clock would be wrong). */
function Clock({ lang, ui }: { lang: Lang; ui: Ui }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 20000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);
  const time = now
    ? new Intl.DateTimeFormat(htmlLang(lang), { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(now)
    : "--:--";
  return (
    <span className="clock">
      <ClockIcon size={14} />
      <time dateTime={now?.toISOString()}>{time}</time>
      <span className="clock__city">{ui.city}</span>
    </span>
  );
}

/** With more screens than this, a tab carries only the first title of its screen; the tooltip has them all. */
const MANY = 5;

export function MenuBar({ data, mirrorHref }: { data: DesktopData; mirrorHref: string }) {
  const { page, ui } = data;
  const where = whereOf(page.slug);
  const base = page.lang === "pt" ? "/pt" : "";
  const pages = (kind: "work" | "projects", all: string): MenuEntry[] => [
    { label: all, href: `${base}/${kind}`, checked: page.slug === `${base}/${kind}` },
    { type: "separator" },
    ...data[kind].map((x) => ({ label: kind === "projects" ? x.file : x.short, href: x.slug, checked: x.slug === page.slug })),
  ];
  const trigger = (label: string, on: boolean) => (
    <Button variant="ghost" size="sm" className={"menu" + (on ? " is-on" : "")} aria-current={on ? "page" : undefined}>
      {label} <ChevronDownIcon size={14} />
    </Button>
  );
  const all: MenuEntry[] = [
    { label: ui.home, href: base || "/", checked: where === "home" },
    { label: ui.work, href: `${base}/work`, checked: where === "work" },
    { label: ui.projects, href: `${base}/projects`, checked: where === "projects" },
    ...(data.notes.length ? [{ label: ui.notes, href: `${base}/notes`, checked: where === "notes" }] : []),
    { label: ui.about, href: `${base}/about`, checked: where === "about" },
  ];
  const here = { home: ui.home, work: ui.work, projects: ui.projects, notes: ui.notes, about: ui.about }[where];
  const other = page.lang === "pt" ? "en" : "pt-BR";
  return (
    <header className="menubar">
      <a className="brand" href={base || "/"} aria-label={`niloo.dev, ${ui.home}`} aria-current={where === "home" ? "page" : undefined}>
        {/* NILoo in pixel art (career-kb canais/marca), our own build output: safe to inline. */}
        <span className="brand__mark" aria-hidden="true" dangerouslySetInnerHTML={{ __html: data.brand }} />
      </a>
      <nav className="menus" aria-label={ui.mainNav}>
        <DropdownMenu label={ui.work} items={pages("work", ui.allWork)} trigger={trigger(ui.work, where === "work")} />
        <DropdownMenu label={ui.projects} items={pages("projects", ui.allProjects)} trigger={trigger(ui.projects, where === "projects")} />
        {data.notes.length ? (
          <Button variant="ghost" size="sm" href={`${base}/notes`} className={"menu" + (where === "notes" ? " is-on" : "")} aria-current={page.slug === `${base}/notes` ? "page" : where === "notes" ? "true" : undefined}>
            {ui.notes}
          </Button>
        ) : null}
        <Button variant="ghost" size="sm" href={`${base}/about`} className={"menu" + (where === "about" ? " is-on" : "")} aria-current={where === "about" ? "page" : undefined}>
          {ui.about}
        </Button>
      </nav>
      <span className="menubar__end">
        <span className="menubar__compact">
          <DropdownMenu
            label={ui.menu}
            items={all}
            align="end"
            trigger={
              <Button variant="ghost" size="sm" className="menu">
                <MenuIcon size={16} /> {here}
              </Button>
            }
          />
        </span>
        <Button variant="ghost" size="sm" className="lang" href={mirrorHref} hrefLang={other} lang={other} aria-label={`${ui.other} (${ui.otherShort})`}>
          {ui.otherShort}
        </Button>
        <Clock lang={page.lang} ui={ui} />
      </span>
    </header>
  );
}

type TaskBarProps = {
  data: DesktopData;
  /** The screens of the page, or the sections of an article, which is one screen. */
  screens: Pick<TaskScreen, "id" | "label" | "full">[];
  target: number;
  goTo: (i: number) => void;
  /** What has the whole desk now (devland.3d, onofre.exe): it is the open task, and its × gives the desk back. */
  app: { name: string; close: () => void } | null;
};
export function TaskBar({ data, screens, target, goTo, app }: TaskBarProps) {
  const { page, ui, next } = data;
  const base = page.lang === "pt" ? "/pt" : "";
  const segs = unPt(page.slug).split("/").filter(Boolean);
  const crumbs = [
    { label: "~", href: segs.length ? base || "/" : undefined },
    ...segs.map((seg, i) => ({ label: seg, href: i < segs.length - 1 ? `${base}/${segs.slice(0, i + 1).join("/")}` : undefined })),
  ];
  const last = target === screens.length - 1;
  const nextKind = next ? { work: ui.nextCase, projects: ui.nextProject, notes: ui.nextArticle }[next.kind] : "";
  const nextLabel = next ? `${nextKind}: ${next.short}` : ui.next;
  return (
    <footer className="taskbar" data-app={app ? "" : undefined}>
      <Breadcrumb label={ui.path} items={crumbs} max={3} className="crumbs" />
      <nav className="tasks" aria-label={ui.screens}>
        {screens.map((s, i) => (
          // A link to the screen's anchor (agents and no-JS readers follow it); the stage handles the click.
          <a
            key={s.id}
            href={`#${s.id}`}
            className={"task" + (i === target && !app ? " is-on" : "")}
            aria-current={i === target && !app ? "step" : undefined}
            title={s.full}
            onClick={(e) => {
              e.preventDefault();
              goTo(i);
            }}
          >
            <span className="task__label">{screens.length > MANY ? s.label.split(" · ")[0] : s.label}</span>
          </a>
        ))}
      </nav>
      <span className="tasks__phone">
        <DropdownMenu
          label={ui.screens}
          side="top"
          items={[{ type: "heading", label: ui.screens }, ...screens.map((s, i) => ({ label: s.label, checked: i === target, onSelect: () => goTo(i) }))]}
          trigger={
            <Button variant="outline" size="sm" className="tasks__current">
              {screens[target]?.label} <ChevronUpIcon size={14} />
            </Button>
          }
        />
      </span>
      {app ? (
        <span className="task task--app is-on">
          <span className="task__label">{app.name}</span>
          <button type="button" className="task__close" aria-label={`${ui.close}: ${app.name}`} onClick={app.close}>
            <XIcon size={16} />
          </button>
        </span>
      ) : null}
      <span className="tray">
        <span className="tray__count" aria-hidden="true">
          {target + 1}/{screens.length}
        </span>
        <IconButton size="sm" variant="outline" label={ui.prev} icon={<ArrowUpIcon />} disabled={target === 0} onClick={() => goTo(target - 1)} />
        {last && next ? (
          <Button size="sm" variant="primary" href={next.slug} aria-label={nextLabel} className="tray__next">
            {nextKind} <ChevronRightIcon size={14} />
          </Button>
        ) : (
          <IconButton size="sm" variant="outline" label={ui.next} icon={<ArrowDownIcon />} disabled={last} onClick={() => goTo(target + 1)} />
        )}
      </span>
    </footer>
  );
}

/** contactId: the section with the email (the icon opens its screen; without JS it is a plain anchor). */
export function DesktopIcons({ data, contactId, onContact }: { data: DesktopData; contactId: string; onContact: () => void }) {
  const { page, ui } = data;
  const base = page.lang === "pt" ? "/pt" : "";
  const icons = [
    { label: ui.icons.work, url: `${base}/work`, Icon: FolderIcon },
    { label: ui.icons.projects, url: `${base}/projects`, Icon: FolderIcon },
    { label: ui.icons.about, url: `${base}/about`, Icon: UserIcon },
    { label: ui.icons.mcp, url: `${base}/projects/niloo-mcp`, Icon: FileIcon },
    { label: ui.icons.devland, url: `${base}/projects/frog-devland#devland-3d`, Icon: PlayIcon },
    { label: ui.icons.github, url: SITE.github, Icon: ExternalLinkIcon },
    { label: ui.icons.contact, url: `#${contactId}`, Icon: InboxIcon, onClick: onContact },
  ];
  return (
    <nav className="icons" aria-label={ui.desktop}>
      {icons.map(({ label, url, Icon, onClick }) => (
        <a
          key={label}
          className="icon"
          href={url}
          target={isExternal(url) ? "_blank" : undefined}
          rel={isExternal(url) ? "noopener" : undefined}
          onClick={
            onClick
              ? (e) => {
                  e.preventDefault();
                  onClick();
                }
              : undefined
          }
        >
          <span className="icon__glyph" aria-hidden="true">
            <Icon size={30} />
          </span>
          <span className="icon__label">{label}</span>
        </a>
      ))}
    </nav>
  );
}
