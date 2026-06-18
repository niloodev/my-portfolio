"use client";

import { useEffect, useRef, useState } from "react";

const SEGMENTS = 22;

export function ProgressMeter() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const ticking = useRef(false);

  useEffect(() => {
    const update = () => {
      ticking.current = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setProgress(p);
      setVisible(window.scrollY > window.innerHeight * 0.6);
    };
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const filled = Math.round(progress * SEGMENTS);
  const pct = Math.round(progress * 100);

  return (
    <div
      className="fixed left-[14px] top-1/2 z-[58] hidden flex-col items-center gap-[9px] -translate-y-1/2 lg:flex"
      style={{ opacity: visible ? 1 : 0, transition: "opacity .45s ease", pointerEvents: "none" }}
      aria-hidden="true"
    >
      <span
        className="silk"
        style={{ fontSize: "7.5px", letterSpacing: ".22em", color: "var(--muted)", writingMode: "vertical-rl", transform: "rotate(180deg)" }}
      >
        PROGRESS
      </span>
      <div
        style={{ padding: "7px 5px", background: "rgba(20,23,29,.62)", border: "1px solid var(--hair)", borderRadius: 3, boxShadow: "inset 0 0 12px rgba(0,0,0,.5)" }}
      >
        <div className="flex flex-col gap-[3px] w-[8px]">
          {Array.from({ length: SEGMENTS }).map((_, i) => (
            <span
              key={i}
              className="block h-[5px] rounded-[1px]"
              style={{
                background: i < filled ? "var(--green)" : "var(--faint)",
                boxShadow: i < filled ? "0 0 6px rgba(78,233,138,.55)" : "none",
                transition: "background .14s ease, box-shadow .14s ease",
              }}
            />
          ))}
        </div>
      </div>
      <span className="vt text-[19px] leading-none" style={{ color: "var(--green2)", textShadow: "0 0 8px rgba(78,233,138,.45)" }}>
        {pct}
      </span>
      <span className="silk text-[7px] -mt-1" style={{ letterSpacing: ".1em", color: "var(--faint)" }}>
        PCT
      </span>
    </div>
  );
}
