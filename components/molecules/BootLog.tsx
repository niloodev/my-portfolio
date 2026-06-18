"use client";

import { useEffect, useState } from "react";
import { BOOT_LINES } from "@/lib/content";
import { useLocale } from "@/components/hooks/useLocale";

export function BootLog() {
  const [count, setCount] = useState(0);
  const locale = useLocale();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const id = window.setTimeout(() => setCount(BOOT_LINES.length), 0);
      return () => window.clearTimeout(id);
    }

    const timers: number[] = [];
    let i = 0;
    const reveal = () => {
      i += 1;
      setCount(i);
      if (i < BOOT_LINES.length) timers.push(window.setTimeout(reveal, 320));
    };
    timers.push(window.setTimeout(reveal, 500));
    return () => timers.forEach(window.clearTimeout);
  }, []);

  return (
    <div className="mono text-[12px] sm:text-[13px] space-y-1" style={{ color: "var(--muted)" }}>
      {BOOT_LINES.slice(0, count).map((line, i) => (
        <div
          key={line.en}
          data-en={line.en}
          data-pt={line.pt}
          style={i === BOOT_LINES.length - 1 ? { color: "var(--green2)" } : undefined}
        >
          {line[locale]}
        </div>
      ))}
    </div>
  );
}
