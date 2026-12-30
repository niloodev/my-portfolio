"use client";
// The terminal: shortcuts for whoever explores (help, whoami, ls, open, run, mcp, curl, contact, pt/en, clear).
import { useState, type ReactNode } from "react";
import { Link, Terminal, type TerminalLine } from "@niloodev/frog-ui";
import { SITE, inLang, unPt } from "@/lib/site";
import type { DesktopData, ListEntry } from "./data";
import { Win } from "./Win";

export const lsLine = ({ slug, start, file }: ListEntry): TerminalLine => ({
  id: slug,
  kind: "output",
  content: (
    <span className="ls">
      {start ? <span className="ls__year">{start} </span> : null}
      <Link href={slug}>{file}</Link>
    </span>
  ),
});

type Props = { id: string; data: DesktopData; order: number; seed: TerminalLine[]; className?: string };

export function Shell({ id, data, order, seed, className = "" }: Props) {
  const { page, ui, work, projects, notes, whoami } = data;
  const [lines, setLines] = useState<readonly TerminalLine[]>(seed);
  const [seeded, setSeeded] = useState(seed);
  // A new seed (the screen measured its height) replaces the lines: React's "adjust state on prop change".
  if (seed !== seeded) {
    setSeeded(seed);
    setLines(seed);
  }
  const lang = page.lang;
  const base = lang === "pt" ? "/pt" : "";
  let n = 0;
  const uid = (p: string) => `${p}${Date.now()}-${n++}`;

  const run = (raw: string) => {
    const cmd = raw.trim();
    const [verb = "", ...rest] = cmd.split(/\s+/);
    const v = verb.toLowerCase();
    const arg = rest.join(" ").toLowerCase().replace(/^~?\/?/, "").replace(/\/$/, "");
    const say = (out: (ReactNode | TerminalLine)[]) =>
      setLines((l) => [
        ...l,
        { id: uid("c"), kind: "command", content: cmd },
        ...out.map((o) => (o && typeof o === "object" && "kind" in (o as object) ? (o as TerminalLine) : { id: uid("o"), kind: "output" as const, content: o as ReactNode })),
      ]);
    const err = (text: string) => say([{ id: uid("e"), kind: "error", content: text }]);
    const go = (slug: string) => {
      say([`${ui.opening} ${unPt(slug)}…`]);
      setTimeout(() => location.assign(slug), 250);
    };
    if (!v) return;
    if (v === "clear") return setLines([]);
    if (v === "help") return say(notes.length ? [ui.help, ui.helpNotes] : [ui.help]);
    if (v === "whoami") return say([whoami, ui.openAbout]);
    if (v === "ls" && /^not/.test(arg) && !notes.length) return err(`${v}: ${arg}: ${ui.noFile}. ${ui.tryLs}`);
    if (v === "ls") return say((arg.startsWith("proj") ? projects : /^not/.test(arg) ? notes : work).map((x) => ({ ...lsLine(x), id: uid("l") })));
    if (v === "mcp") return say([ui.mcpIntro, <code key="c">{`claude mcp add --transport http niloo ${SITE.mcp}`}</code>, <Link key="l" href={`${base}/projects/niloo-mcp`}>{ui.mcpMore}</Link>]);
    if (v === "curl") return say([ui.curlHint, <code key="c">curl -L niloo.dev{unPt(page.slug) === "/" && lang === "en" ? "" : page.slug}</code>]);
    if (v === "run") {
      if (/^devland/.test(arg)) return go(`${base}/projects/frog-devland#devland-3d`);
      if (/^onofre/.test(arg)) return go(`${base}/work/onofre-ai-sales-agent#${lang === "pt" ? "o-que-eu-fiz" : "what-i-did"}`);
      return err(`${v}: ${arg || "?"}: ${ui.noFile}. ${ui.tryHelp}`);
    }
    if (v === "contact" || v === "email" || v === "mail") return say([<Link key="m" href={`mailto:${SITE.email}`}>{SITE.email}</Link>]);
    if (v === "pt" || v === "en") return go(inLang(unPt(page.slug), v));
    if (["open", "cd", "cat"].includes(v)) {
      if (!arg) return err(`${v}: ${ui.tryHelp}`);
      if (/^(about|sobre)/.test(arg)) return go(`${base}/about`);
      if (/^(work|cases)$/.test(arg)) return go(`${base}/work`);
      if (/^(projects|projetos)$/.test(arg)) return go(`${base}/projects`);
      if (/^(notes|notas|blog)$/.test(arg) && notes.length) return go(`${base}/notes`);
      const name = arg.split("/").pop() || arg;
      const target = [...work, ...projects, ...notes].find((x) => x.file.includes(name));
      return target ? go(target.slug) : err(`${v}: ${arg}: ${ui.noFile}. ${ui.tryLs}`);
    }
    err(`${ui.notFound}: ${verb}. ${ui.tryHelp}`);
  };

  return (
    <Win id={id} title={`${ui.terminal}: niloo:~`} order={order} flush fixed className={"win--term " + className}>
      <Terminal prompt="niloo:~$" lines={lines} onCommand={run} label={ui.termLabel} maxHeight="17rem" />
    </Win>
  );
}
