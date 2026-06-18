"use client";

import { useEffect, useRef } from "react";

export function BackgroundFX() {
  const boardRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const board = boardRef.current;
    const grid = gridRef.current;
    const glow = glowRef.current;
    if (!board || !grid) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let mx = 0;
    let my = 0;
    let cmx = 0;
    let cmy = 0;
    let gx = 50;
    let gy = 34;
    let cgx = 50;
    let cgy = 34;
    let dx = 0;
    let dy = 0;

    const onMove = (e: PointerEvent) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      mx = e.clientX / w - 0.5;
      my = e.clientY / h - 0.5;
      gx = (e.clientX / w) * 100;
      gy = (e.clientY / h) * 100;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const AMBIENT = 52;
    const MOUSE = 80;
    let raf = 0;

    const tick = (now: number) => {
      const t = now * 0.001;
      const ax = Math.sin(t * 0.37);
      const ay = Math.sin(t * 0.29 + 1.3);
      cmx += (mx - cmx) * 0.06;
      cmy += (my - cmy) * 0.06;
      const tx = ax * AMBIENT + cmx * MOUSE;
      const ty = ay * AMBIENT + cmy * MOUSE;
      board.style.transform = `translate3d(${(-tx).toFixed(2)}px, ${(-ty).toFixed(2)}px, 0)`;
      dx -= 0.28;
      dy += 0.28;
      grid.style.backgroundPosition = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
      if (glow) {
        cgx += (gx - cgx) * 0.12;
        cgy += (gy - cgy) * 0.12;
        glow.style.setProperty("--gx", `${cgx.toFixed(1)}%`);
        glow.style.setProperty("--gy", `${cgy.toFixed(1)}%`);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={boardRef} className="grid-board" aria-hidden="true">
        <div ref={gridRef} className="grid-bg" />
      </div>
      <div ref={glowRef} className="grid-glow" aria-hidden="true" />
    </>
  );
}
