"use client";
// The folders of a project as an editor shows them, in the order of the layers, beside what someone could ask for:
// a request lights the files that would change and opens one of them at the lines. Every request also lists its files,
// so nothing depends on the click.
import { useState } from "react";
import { FileIcon, FolderIcon, FolderOpenIcon } from "@niloodev/frog-ui";
import type { Ask, T, TreeNode, Visual } from "@/lib/content/types";
import type { Lang } from "@/lib/site";

/** The role is in the suffix (.hook.ts), so it stands out from the name of the unit. */
function FileName({ name }: { name: string }) {
  const at = name.indexOf(".", name.lastIndexOf("/") + 1);
  return (
    <>
      {name.slice(0, at)}
      <b>{name.slice(at)}</b>
    </>
  );
}

const holds = (n: TreeNode, lit: string[]): boolean => lit.includes(n.name) || !!n.children?.some((c) => holds(c, lit));

/** The open file, with the lines that the request would change. The code is what the repository has, never a rewrite. */
function Editor({ open, marked }: { open: Ask["open"]; marked: string }) {
  return (
    <div className="explorer__editor">
      <div className="explorer__bar">
        <p className="explorer__tab">
          <FileIcon size={14} />
          <span>
            <FileName name={open.file} />
          </span>
        </p>
        <p className="explorer__key">{marked}</p>
      </div>
      <pre className="explorer__code" tabIndex={0} aria-label={open.file}>
        <code>
          {open.code.map((line, i) => (
            <span key={i} className={"explorer__line" + (open.mark.includes(i) ? " is-marked" : "")}>
              <span className="explorer__n" aria-hidden="true">
                {open.from + i}
              </span>
              {open.mark.includes(i) ? <mark>{line}</mark> : line}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

function Nodes({ nodes, lit, lang }: { nodes: TreeNode[]; lit: string[]; lang: Lang }) {
  return (
    <ul className="explorer__list" role="list">
      {nodes.map((n) => {
        const dir = !!n.children || !!n.layer;
        const Glyph = n.children ? FolderOpenIcon : dir ? FolderIcon : FileIcon;
        return (
          <li key={n.name} className={holds(n, lit) ? "is-path" : undefined}>
            <span className={"explorer__row" + (n.layer ? " is-layer" : "") + (lit.includes(n.name) ? " is-lit" : "")}>
              <Glyph size={14} className="explorer__icon" />
              <span className="explorer__name">{dir ? `${n.name}/` : <FileName name={n.name} />}</span>
              {n.note ? <span className="explorer__note">{n.note[lang]}</span> : null}
            </span>
            {n.children ? <Nodes nodes={n.children} lit={lit} lang={lang} /> : null}
          </li>
        );
      })}
    </ul>
  );
}

export function Explorer({ v, lang }: { v: Extract<Visual, { kind: "tree" }>; lang: Lang }) {
  const [at, setAt] = useState(0);
  const t = (x: T) => x[lang];
  return (
    <figure className="explorer">
      <div className="explorer__tree">
        <span className="explorer__down" aria-hidden="true" />
        <Nodes nodes={v.tree} lit={v.asks[at].files} lang={lang} />
      </div>
      <div className="explorer__asks">
        <p className="explorer__title">{t(v.asksTitle)}</p>
        <ul role="list">
          {v.asks.map((a, i) => (
            <li key={i}>
              <button type="button" className={"explorer__ask" + (i === at ? " is-on" : "")} aria-pressed={i === at} onClick={() => setAt(i)}>
                <span className="explorer__text">&ldquo;{t(a.text)}&rdquo;</span>
                <span className="explorer__files">
                  {a.files.join(", ")}
                  {a.more ? ` ${t(a.more)}` : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Editor open={v.asks[at].open} marked={t(v.marked)} />
      {v.caption ? <figcaption className="vis__caption">{t(v.caption)}</figcaption> : null}
    </figure>
  );
}
