"use client";
// The action of a project that is installed: one command per line, each with its own button, and what to ask next.
// Everything comes from the section of the copy: its code blocks are the ways to install, and its list, what to ask.
import { useState } from "react";
import { Button, SegmentedControl, useClipboard } from "@niloodev/frog-ui";
import { Blocks } from "@/components/content/Blocks";
import { useHydrated } from "@/hooks/env";
import type { Block, Ui } from "@/lib/content/types";
import { plain } from "@/lib/markdown";

const ASK = /^\*\*([^*]+?):?\*\*\s*`([^`]+)`$/;

function Command({ text, ui, first }: { text: string; ui: Ui; first?: boolean }) {
  const { status, copy } = useClipboard();
  return (
    <div className={"inst__cmd" + (first ? " is-first" : "")}>
      <code>{text}</code>
      {status === "failed" ? <span className="inst__failed">{ui.copyFailed}</span> : null}
      <Button size="sm" variant={first ? "primary" : "outline"} aria-label={`${ui.copyCode}: ${text}`} onClick={() => copy(text)}>
        {status === "copied" ? ui.copied : ui.copyCode}
      </Button>
      <span role="status" className="sr-only">
        {status === "copied" ? ui.copied : status === "failed" ? ui.copyFailed : ""}
      </span>
    </div>
  );
}

export function Install({ blocks, k, ui }: { blocks: Block[]; k: string; ui: Ui }) {
  const hydrated = useHydrated();
  const ways = blocks.filter((b) => b.t === "code");
  const [way, setWay] = useState("0");
  const [first, then, ...rest] = blocks.filter((b) => b.t === "p");
  const asks = blocks.flatMap((b) => (b.t === "ul" ? b.items : [])).flatMap((x) => {
    const m = x.match(ASK);
    return m ? [{ label: m[1], text: m[2] }] : [];
  });
  return (
    <div className="inst">
      <ol className="inst__steps">
        <li>
          <p className="inst__head">{first ? plain(first.text) : null}</p>
          {hydrated ? <SegmentedControl label={first ? plain(first.text) : ""} size="sm" value={way} onValueChange={setWay} items={ways.map((w, i) => ({ value: String(i), label: w.file || w.lang }))} /> : null}
          {ways.map((w, i) =>
            hydrated && String(i) !== way ? null : (
              <div key={i} className="inst__way">
                {hydrated ? null : <p className="inst__label">{w.file}</p>}
                {w.text.split("\n").map((line, j) => (
                  <Command key={line} text={line} ui={ui} first={!j} />
                ))}
              </div>
            ),
          )}
        </li>
        <li>
          <p className="inst__head">{then ? plain(then.text) : null}</p>
          <div className="inst__asks">
            {asks.map((a) => (
              <div key={a.text}>
                <p className="inst__label">{a.label}</p>
                <Command text={a.text} ui={ui} />
              </div>
            ))}
          </div>
        </li>
      </ol>
      <div className="inst__foot">
        <Blocks blocks={rest} k={k} ui={ui} />
      </div>
    </div>
  );
}
