"use client";
// A window: powers on with the CRT reveal, comes to the front on click or on focus of something focusable,
// drags by its title bar on a desktop pointer, shades (_), maximizes (□) and closes (×). Everything resets
// when the screen changes. fixedSize: a window whose content has its own size (a photo, an image) cannot be
// maximized; □ is disabled. Ported from design/prototype/app.js (Win, Viewer).
import Image from "next/image";
import { useLayoutEffect, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { IconButton, Link, MinusIcon, Reveal, SquareIcon, Window, XIcon } from "@niloodev/frog-ui";
import { DRAG, matches } from "@/hooks/env";
import { clamp } from "@/lib/desk/screens";
import { useWm } from "./wm";

type WinProps = {
  id: string;
  title: string;
  order?: number;
  lead?: boolean;
  flush?: boolean;
  /** Content with its own height (terminal, viewer): never capped by the desk fit. */
  fixed?: boolean;
  /** Content with its own size (photo, image): □ disabled. */
  fixedSize?: boolean;
  footer?: ReactNode;
  className?: string;
  /** Keys pressed with the focus anywhere in the window, its title bar included. */
  onKeyDown?: (e: KeyboardEvent) => void;
  children: ReactNode;
};

export function Win({ id, title, order = 0, lead, flush, fixed, fixedSize, footer, className = "", onKeyDown, children }: WinProps) {
  const { st, api, on, ui, frontId, reduced } = useWm();
  useLayoutEffect(() => api.register(id, title, order, !!lead), [api, id, title, order, lead]);
  useLayoutEffect(() => () => api.unregister(id), [api, id]);
  if (st.closed.includes(id)) return null;
  // Before the windows register (the server HTML, the first client render) the lead window is in front,
  // so a phone shows it at once instead of an empty desk.
  const front = frontId === undefined ? !!lead : frontId === id;
  const shaded = !!st.shade[id];
  const maxed = st.max === id;
  const pos = st.pos[id];

  const drag = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0 || (e.target as Element).closest("button, a, input") || maxed || !matches(DRAG)) return;
    const bar = e.currentTarget;
    // The title bar is always inside a window, and a window always inside a desk.
    const el = bar.closest<HTMLElement>(".win")!;
    const desk = el.closest<HTMLElement>(".desk")!;
    const s = Number(desk.dataset.scale) || 1;
    const r = el.getBoundingClientRect(), d = desk.getBoundingClientRect();
    const start = { x: e.clientX, y: e.clientY, ox: pos?.x || 0, oy: pos?.y || 0 };
    const lim = { x0: (d.left - r.left) / s, x1: (d.right - r.right) / s, y0: (d.top - r.top) / s, y1: (d.bottom - r.top - 48) / s };
    let last = { x: start.ox, y: start.oy };
    bar.setPointerCapture(e.pointerId);
    el.classList.add("is-dragging");
    api.front(id);
    const move = (ev: PointerEvent) => {
      last = {
        x: start.ox + clamp((ev.clientX - start.x) / s, lim.x0, lim.x1),
        y: start.oy + clamp((ev.clientY - start.y) / s, lim.y0, lim.y1),
      };
      el.style.translate = `${last.x}px ${last.y}px`;
    };
    const up = () => {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", up);
      bar.removeEventListener("pointercancel", up);
      el.classList.remove("is-dragging");
      api.move(id, last);
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", up);
    bar.addEventListener("pointercancel", up);
  };

  const controls = (
    <span className="wctl">
      <IconButton size="sm" variant="ghost" label={`${shaded ? ui.unmin : ui.min}: ${title}`} pressed={shaded} icon={<MinusIcon />} onClick={() => api.shade(id)} />
      <IconButton
        size="sm"
        variant="ghost"
        label={`${maxed ? ui.restore : ui.max}: ${title}`}
        pressed={maxed}
        icon={<SquareIcon />}
        disabled={!!fixedSize}
        onClick={() => api.max(id)}
      />
      <IconButton size="sm" variant="ghost" label={`${ui.close}: ${title}`} icon={<XIcon />} onClick={() => api.close(id)} />
    </span>
  );

  return (
    <Reveal
      effect="crt"
      shown={reduced || on}
      repeat
      delay={reduced ? 0 : 70 + Math.min(order * 55, 165)}
      className={"win " + (front ? "is-front " : "") + (shaded ? "is-shaded " : "") + (maxed ? "is-max " : "") + className}
      data-fixed={fixed ? "1" : undefined}
      data-win={id}
      // Behind the maximized window nothing can be seen, so nothing takes the focus.
      inert={(!!st.max && !maxed) || undefined}
      style={pos ? { translate: `${pos.x}px ${pos.y}px` } : undefined}
      onPointerDown={() => api.front(id)}
      onKeyDown={onKeyDown}
      onFocusCapture={(e) => {
        if ((e.target as HTMLElement).tabIndex >= 0) api.front(id);
      }}
    >
      <Window
        title={title}
        active={front}
        flush
        footer={shaded ? null : footer}
        aside={controls}
        titlebarProps={{ dots: false, flush: true, className: "win__bar", onPointerDown: drag }}
      >
        <div
          className={"win__body" + (flush ? " win__body--flush" : "")}
          hidden={shaded}
          onScroll={(e) => {
            const b = e.currentTarget;
            if (!b.dataset.scroll) return;
            b.dataset.scroll = b.scrollTop + b.clientHeight >= b.scrollHeight - 2 ? "end" : "more";
          }}
        >
          {children}
        </div>
      </Window>
    </Reveal>
  );
}

type ViewerProps = {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  /** "cover" fills the frame from the top of the picture (or from the bottom, with `from`); "contain" keeps a logo whole on the sunken background. */
  fit?: "cover" | "contain";
  from?: "bottom";
  /** Where the picture leads. The text or the caption has the same link, so Tab stops only there. */
  href?: string;
  name: string;
  caption?: ReactNode;
  text?: ReactNode;
  order?: number;
};
/** One picture in a window (the cover of a project, a logo): no □, its size is its own. The project's own page has the Gallery. */
export function Viewer({ id, src, width, height, alt, fit = "cover", from, href, name, caption, text, order }: ViewerProps) {
  const { refit } = useWm();
  const image = <Image className="viewer__img viewer__img--frame" data-fit={fit} data-from={from} src={src} width={width} height={height} sizes="(max-width: 700px) 100vw, 33vw" alt={alt} onLoad={refit} />;
  return (
    <Win
      id={id}
      title={name}
      order={order}
      flush
      fixed
      fixedSize
      className="win--viewer"
      footer={caption ? <span className="viewer__cap">{caption}</span> : null}
    >
      {href ? (
        <Link className="viewer__link" href={href} tabIndex={-1}>
          {image}
        </Link>
      ) : (
        image
      )}
      {text ? <p className="p viewer__text">{text}</p> : null}
    </Win>
  );
}
