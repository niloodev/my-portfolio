"use client";
// The pond in a window. Only decoration (every word is in the HTML), so it is hidden from screen readers, it starts after
// the page is up, and it stands still whenever nobody can see it.
import { useEffect, useRef } from "react";
import { prefersReduced } from "@/hooks/env";
import { useWm } from "@/components/desktop/wm";
import { createPond, perSection, wide, type Palette, type Pond as Drawing } from "@/lib/pond";

/** Screen pixels per pixel of art: always a whole number. */
const SCALE = 4;
const FRAME = 140;

const TOKENS = { sunk: "surface-sunken", strong: "text-strong", green: "green", magenta: "magenta", amber: "amber", cyan: "cyan", azure: "azure" } as const;
/** The frog-ui tokens as #rrggbb: a canvas does not read custom properties, but it does write any color this way. */
function readPalette(): Palette {
  const style = getComputedStyle(document.documentElement);
  const pen = document.createElement("canvas").getContext("2d");
  const hex = (token: string) => {
    if (!pen) return "#000000";
    pen.fillStyle = style.getPropertyValue(`--frog-${token}`).trim();
    return String(pen.fillStyle);
  };
  return Object.fromEntries(Object.entries(TOKENS).map(([k, token]) => [k, hex(token)])) as Palette;
}

type Props = {
  /** The pixel grid of the brand, for the eyes on the water. */
  symbol: string[];
  /** The pond of an article: how many sections it has and the one being read. Without it, the pond of the timeline. */
  sections?: number;
  at?: number;
};
export function Pond({ symbol, sections, at = -1 }: Props) {
  const { on } = useWm();
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pond = useRef<Drawing | null>(null);
  const now = useRef(at);

  useEffect(() => {
    now.current = at;
    pond.current?.select(at);
  }, [at]);

  useEffect(() => {
    const el = box.current, cv = canvas.current;
    if (!on || !el || !cv) return undefined;
    const still = prefersReduced();
    const palette = readPalette();
    let seen = true;
    let timer: ReturnType<typeof setInterval> | undefined;
    const run = () => {
      clearInterval(timer);
      timer = !still && seen && !document.hidden ? setInterval(() => pond.current?.tick(), FRAME) : undefined;
    };
    const lay = () => {
      const w = Math.ceil(el.clientWidth / SCALE), h = Math.ceil(el.clientHeight / SCALE);
      if (w < 20 || h < 20 || (pond.current && cv.width === w && cv.height === h)) return;
      cv.style.width = `${w * SCALE}px`;
      cv.style.height = `${h * SCALE}px`;
      pond.current = createPond(cv, sections ? perSection(w, h, sections) : wide(w, h), palette, symbol, still, now.current);
      pond.current?.draw();
    };
    const size = new ResizeObserver(lay);
    size.observe(el);
    // Minimized, behind the tab of a phone or closed: not on the screen, so not running.
    const sight = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      run();
    });
    sight.observe(el);
    document.addEventListener("visibilitychange", run);
    return () => {
      clearInterval(timer);
      size.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", run);
      pond.current = null;
    };
  }, [on, sections, symbol]);

  const place = (e: React.PointerEvent): [number, number] => {
    const b = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - b.left) / b.width) * canvas.current!.width, ((e.clientY - b.top) / b.height) * canvas.current!.height];
  };
  return (
    <div className="pond__water" ref={box} aria-hidden="true">
      <canvas
        ref={canvas}
        onPointerDown={(e) => pond.current?.touch(...place(e))}
        onPointerMove={(e) => pond.current?.point(place(e))}
        onPointerLeave={() => pond.current?.point(null)}
      />
    </div>
  );
}
