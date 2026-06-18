"use client";

import { useEffect, useRef, useState } from "react";
import { PANELS } from "@/lib/content";
import { Cursor } from "@/components/atoms/Cursor";
import { useLocale } from "@/components/hooks/useLocale";

export function WhoamiTerminal() {
  const [activeKey, setActiveKey] = useState(PANELS[0].key);
  const locale = useLocale();
  const panelRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const panel = PANELS.find((p) => p.key === activeKey) ?? PANELS[0];
    const text = panel.text[locale];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = text;
      return;
    }

    el.textContent = text;
    el.style.minHeight = `${Math.max(el.offsetHeight, 150)}px`;
    el.textContent = "";

    let i = 0;
    const step = Math.max(2, Math.ceil(text.length / 140));
    const interval = window.setInterval(() => {
      i += step;
      el.textContent = text.slice(0, i);
      if (i >= text.length) window.clearInterval(interval);
    }, 14);

    return () => window.clearInterval(interval);
  }, [activeKey, locale]);

  return (
    <>
      <p className="vt text-3xl sm:text-4xl mb-6" style={{ color: "var(--green2)" }}>
        $ whoami
        <Cursor />
      </p>

      <div className="flex flex-wrap gap-2 mb-6">
        {PANELS.map((panel) => (
          <button
            key={panel.key}
            type="button"
            onClick={() => setActiveKey(panel.key)}
            data-en={panel.label.en}
            data-pt={panel.label.pt}
            aria-pressed={panel.key === activeKey}
            className={`tabbtn chip silk text-[9px] tracking-wider ${panel.key === activeKey ? "active" : ""}`}
            style={{ color: "var(--t2)" }}
          >
            {panel.label.en}
          </button>
        ))}
      </div>

      <p
        ref={panelRef}
        className="mono text-sm sm:text-[15px] leading-relaxed min-h-[150px]"
        style={{ color: "var(--t2)" }}
      />
    </>
  );
}
