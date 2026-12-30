// Renders the copy's blocks (window bodies and the plain document). No state: works on the server
// and inside the desktop. Same markup as design/prototype/app.js (Blocks, Para, Actions, Quote, Entry).
import Image from "next/image";
import { Fragment, type MouseEvent, type ReactNode } from "react";
import { Button, CodeBlock, CopyField, DescriptionList, FileIcon, Link, List, VisuallyHidden } from "@niloodev/frog-ui";
import type { Block, Ui } from "@/lib/content/types";
import { factItems, isActionRow, isEntry, isExternal, links, metaFields, plain, stripEmoji } from "@/lib/markdown";

/** The visible publication date of a case or project (= datePublished), shown beside its byline. */
export type Dated = { iso: string; text: string };
type Ctx = { ui: Ui; date?: Dated };
/** What an article does with its pictures: their number in the text, and a click that opens one over the desk. */
type FigureCtx = { number: (src: string) => number; open: (src: string, e: MouseEvent<HTMLAnchorElement>) => void };

/** frog-ui highlights a few grammars; the languages with the same comments, strings and most words borrow the closest. */
const GRAMMAR: Record<string, "tsx" | "css" | "bash" | "json"> = {
  ...Object.fromEntries("ts tsx js jsx mjs rust rs dart java kotlin swift go php lua luau".split(" ").map((l) => [l, "tsx" as const])),
  css: "css", scss: "css", bash: "bash", sh: "bash", zsh: "bash", console: "bash", json: "json", jsonc: "json",
};

const BYLINE = /^(By|Por)\b/;
const When = ({ date }: { date: Dated }) => <time dateTime={date.iso}>{date.text}</time>;

/** **bold**, [links](url) and `code` inside a line of copy. nt: the page language's "(opens in a new tab)". */
export function inline(text: string, key = "i", nt?: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`/g;
  let last = 0;
  let n = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${n++}`;
    if (m[1] !== undefined) out.push(<strong key={k}>{inline(m[1], k, nt)}</strong>);
    else if (m[2] !== undefined)
      out.push(
        <Link key={k} href={m[3]} external={isExternal(m[3])} newTabLabel={nt}>
          {inline(m[2], k, nt)}
        </Link>,
      );
    else out.push(<code key={k}>{m[4]}</code>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Actions({ text, ui }: { text: string; ui: Ui }) {
  const all = links(text);
  const here = (l: { url: string }) => /^[/#]/.test(l.url);
  const internal = all.filter(here);
  const mail = all.find((l) => l.url.startsWith("mailto:"));
  const rest = all.filter((l) => !here(l) && l !== mail);
  const first = !internal.length && !mail ? rest.shift() : null;
  return (
    <div className="actions">
      {internal.map((l, i) => (
        <Button key={l.url} href={l.url} variant={i === 0 ? "primary" : "outline"}>
          {stripEmoji(l.label)}
        </Button>
      ))}
      {first && (
        <Button
          variant="primary"
          href={first.url}
          target={isExternal(first.url) ? "_blank" : undefined}
          rel={isExternal(first.url) ? "noopener" : undefined}
        >
          {stripEmoji(first.label)}
        </Button>
      )}
      {mail && !internal.length && (
        <Button variant="primary" href={mail.url}>
          {ui.email}
        </Button>
      )}
      {mail && <MailField ui={ui} value={mail.url.replace(/^mailto:/, "")} />}
      <span className="actions__links">
        {rest.map((l, i) => (
          <Fragment key={l.url}>
            {i ? " · " : ""}
            <Link href={l.url} external={isExternal(l.url)} newTabLabel={ui.newTab}>
              {stripEmoji(l.label)}
            </Link>
          </Fragment>
        ))}
      </span>
    </div>
  );
}

export function Para({ text, k, ui, date }: { text: string; k: string } & Ctx) {
  if (isActionRow(text)) return <Actions text={text} ui={ui} />;
  const code = text.match(/^`([^`]+)`$/);
  if (code) return <CopyField className="code-field" value={code[1]} aria-label={ui.codeField} copyLabel={ui.copyCode} copiedLabel={ui.copied} />;
  const meta = metaFields(text);
  if (meta)
    return (
      <DescriptionList
        direction="row"
        divided
        items={meta.map((f, i) => ({
          id: i,
          label: f.label,
          value:
            date && i === 0 && BYLINE.test(f.label) ? (
              <>
                {inline(f.value, `${k}-${i}`, ui.newTab)} · <When date={date} />
              </>
            ) : (
              inline(f.value, `${k}-${i}`, ui.newTab)
            ),
        }))}
      />
    );
  const lines = text.split("\n");
  return (
    <p className="p">
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i ? <br /> : null}
          {inline(l, `${k}-${i}`, ui.newTab)}
        </Fragment>
      ))}
      {date && BYLINE.test(text) && !text.includes("**") ? (
        <>
          {" "}
          <When date={date} />
        </>
      ) : null}
    </p>
  );
}

export function Quote({ lines, k, nt }: { lines: string[]; k: string; nt?: string }) {
  const body = lines.filter((l) => !/^\*\*/.test(l) && l.trim());
  const who = lines.find((l) => /^\*\*/.test(l)) || "";
  return (
    <figure className="review">
      <blockquote>
        {body.map((l, i) => (
          <p key={i}>{inline(l, `${k}-${i}`, nt)}</p>
        ))}
      </blockquote>
      {who && <figcaption>{inline(who, `${k}-w`, nt)}</figcaption>}
    </figure>
  );
}

/** An entry of a folder (a case or project with its link). Compact: the featured window of the home. */
export function Entry({ head, body, k, compact, nt }: { head: string; body: string; k: string; compact?: boolean; nt?: string }) {
  const [desc, ...meta] = body.split("\n");
  if (compact) {
    const proof = desc
      .split(/(?<=\.)\s+/)
      .filter((x) => /\d/.test(plain(x)))
      .pop();
    return (
      <article className="file">
        <FileIcon size={18} className="file__icon" />
        <div>
          <h2 className="file__title">{inline(head, k, nt)}</h2>
          {proof ? <p className="p file__proof">{inline(proof, `${k}p`, nt)}</p> : null}
          {meta.length ? <p className="file__meta">{inline(meta.join(" "), `${k}m`, nt)}</p> : null}
        </div>
      </article>
    );
  }
  return (
    <article className="file">
      <FileIcon size={18} className="file__icon" />
      <div>
        <h3 className="file__title">{inline(head, k, nt)}</h3>
        <p className="p">{inline(desc, `${k}d`, nt)}</p>
        {meta.length ? <p className="file__meta">{inline(meta.join(" "), `${k}m`, nt)}</p> : null}
      </div>
    </article>
  );
}

export function Blocks({ blocks, k = "b", ui, date, figure }: { blocks: Block[]; k?: string; figure?: FigureCtx } & Ctx) {
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const key = `${k}${i}`;
    if (b.t === "h3") {
      if (isEntry(blocks, i)) {
        const run: ReactNode[] = [];
        while (i < blocks.length && isEntry(blocks, i)) {
          const head = blocks[i] as { text: string };
          const body = blocks[i + 1] as { text: string };
          run.push(<Entry key={`${k}${i}`} k={`${k}${i}`} head={head.text} body={body.text} nt={ui.newTab} />);
          i += 2;
        }
        i--;
        out.push(
          <div key={key} className="files">
            {run}
          </div>,
        );
        continue;
      }
      out.push(
        <h3 key={key} className="h3">
          {inline(b.text, key, ui.newTab)}
        </h3>,
      );
    } else if (b.t === "p") out.push(<Para key={key} k={key} text={b.text} ui={ui} date={date} />);
    else if (b.t === "ul") {
      const facts = factItems(b.items);
      if (facts)
        out.push(
          <DescriptionList
            key={key}
            direction="row"
            divided
            items={facts.map((f, j) => ({ id: j, label: f.label, value: inline(f.value, `${key}-${j}`, ui.newTab) }))}
          />,
        );
      else
        out.push(
          <List key={key} className="list" marker="caret" items={b.items.map((it, j) => ({ id: j, content: inline(it, `${key}-${j}`, ui.newTab) }))} />,
        );
    } else if (b.t === "code")
      out.push(<CodeBlock key={key} className="code" code={b.text} language={GRAMMAR[b.lang] || "text"} title={b.file || b.lang} copyLabel={ui.copyCode} copiedLabel={ui.copied} failedLabel={ui.copyFailed} />);
    else if (b.t === "figure")
      out.push(
        <figure key={key} className="fig">
          <a href={b.src} onClick={(e) => figure?.open(b.src, e)}>
            <VisuallyHidden>{ui.openFigure}: </VisuallyHidden>
            <Image src={b.src} width={b.width} height={b.height} alt={b.alt} sizes="(max-width: 700px) 100vw, 740px" quality={90} />
          </a>
          <figcaption>
            {figure ? (
              <strong>
                {ui.figure} {figure.number(b.src)}.{" "}
              </strong>
            ) : null}
            {inline(b.caption, key, ui.newTab)}
          </figcaption>
        </figure>,
      );
    else if (b.t === "quote" && b.pull)
      out.push(
        <p key={key} className="pull">
          {b.lines.filter((l) => l.trim()).map((l, j) => (
            <Fragment key={j}>
              {j ? " " : null}
              {inline(l, `${key}-${j}`, ui.newTab)}
            </Fragment>
          ))}
        </p>,
      );
    else if (b.t === "quote") out.push(<Quote key={key} k={key} lines={b.lines} nt={ui.newTab} />);
    else if (b.t === "table") {
      out.push(
        b.head.length === 2 ? (
          <DescriptionList
            key={key}
            direction="row"
            divided
            items={b.rows.map((r, j) => ({ id: j, label: inline(r[0], `${key}-${j}a`, ui.newTab), value: inline(r[1], `${key}-${j}b`, ui.newTab) }))}
          />
        ) : (
          <div key={key} className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  {b.head.map((h, j) => (
                    <th key={j}>{inline(h, `${key}h${j}`, ui.newTab)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, j) => (
                  <tr key={j}>
                    {r.map((c, x) => (
                      <td key={x}>{inline(c, `${key}-${j}-${x}`, ui.newTab)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ),
      );
    }
  }
  return <>{out}</>;
}

/** The email in a field that copies it, labeled for screen readers and agents. */
export function MailField({ ui, value }: { ui: Ui; value: string }) {
  return <CopyField className="mail" value={value} aria-label={ui.emailField} copyLabel={ui.copyEmail} copiedLabel={ui.copied} />;
}
