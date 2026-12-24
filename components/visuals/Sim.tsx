"use client";
// onofre.exe before it opens: the start of the story and the button. The map of the agent (desktop/Xray.tsx) takes the
// whole desk. Without JS, and if they do not open, the same story is text.
import { useMemo, useRef } from "react";
import { Button } from "@niloodev/frog-ui";
import { useAppWindow } from "@/components/desktop/useDeskApp";
import { Win } from "@/components/desktop/Win";
import { useHydrated } from "@/hooks/env";
import { inLanguage } from "@/lib/content/language";
import type { Visual } from "@/lib/content/types";
import type { SimText } from "@/lib/onofre/text";
import type { Lang } from "@/lib/site";

const MAP = ["me", "code", "db", "person", "worker"] as const;

function Story({ t }: { t: SimText }) {
  return (
    <>
      <ul className="sim__parts">
        {MAP.map((n) => (
          <li key={n}>
            <strong>{t.nodes[n].name}:</strong> {t.nodes[n].what}
          </li>
        ))}
      </ul>
      <ol className="sim__parts">
        <li>
          {t.labels.team}: {t.ask}
        </li>
        {(["notes", "rules"] as const).map((r) => (
          <li key={r}>
            <code>{t.tools[r].name}</code> {t.results[r]}
          </li>
        ))}
        <li>
          <code>{t.tools.propose.name}</code> {t.drafts.clean}
        </li>
        <li>{t.says.deciding}</li>
      </ol>
      <p className="p">
        <strong>{t.labels.yes}:</strong> {t.says.done}
      </p>
      <p className="p">
        <strong>{t.labels.no}:</strong> {t.says.returned}
      </p>
    </>
  );
}

export function SimWin({ v, id, order, lang }: { v: Extract<Visual, { kind: "sim" }>; id: string; order: number; lang: Lang }) {
  const t = useMemo(() => inLanguage<SimText>(v, lang), [v, lang]);
  const hydrated = useHydrated();
  const main = useRef<HTMLButtonElement>(null);
  const { state, run } = useAppWindow(id, main);
  const loading = state === "loading", failed = state === "failed";
  return (
    <Win id={id} title={v.file} order={order} className="win--sim">
      <p className="p">{t.lead}</p>
      {hydrated ? (
        <p className="sim__open">
          <Button ref={main} variant="primary" loading={loading} onClick={run}>
            {loading ? t.labels.loading : t.labels.open}
          </Button>
        </p>
      ) : null}
      {failed ? (
        <p className="p" role="status">
          {t.labels.failed}
        </p>
      ) : null}
      {!hydrated || failed ? <Story t={t} /> : null}
      <p className="sim__note">{t.note}</p>
    </Win>
  );
}
