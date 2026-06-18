"use client";

import { useEffect, useRef } from "react";
import { SPOKEN } from "@/lib/content";

const TOTAL = 20;

export function LanguageBars() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const rows = Array.from(root.querySelectorAll<HTMLElement>(".lang-row"));

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const fill = (row: HTMLElement, instant: boolean) => {
      const segs = Array.from(row.querySelectorAll<HTMLElement>('.seg[data-on="1"]'));
      segs.forEach((seg, i) => {
        if (instant) seg.classList.add("on");
        else window.setTimeout(() => seg.classList.add("on"), i * 38);
      });
    };

    if (reduced) {
      rows.forEach((row) => fill(row, true));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          fill(entry.target as HTMLElement, false);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );

    rows.forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="space-y-5">
      {SPOKEN.map((lang) => {
        const on = Math.round((TOTAL * lang.pct) / 100);
        return (
          <div key={lang.name} className="lang-row" data-pct={lang.pct}>
            <div className="flex justify-between mono text-xs mb-2">
              <span style={{ color: "var(--t1)" }}>{lang.name}</span>
              <span
                data-en={lang.level.en}
                data-pt={lang.level.pt}
                style={{ color: lang.warn ? "var(--yellow)" : "var(--green2)" }}
              >
                {lang.level.en}
              </span>
            </div>
            <div className="flex gap-[3px]">
              {Array.from({ length: TOTAL }).map((_, i) => (
                <span key={i} className="seg flex-1" data-on={i < on ? 1 : 0} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
