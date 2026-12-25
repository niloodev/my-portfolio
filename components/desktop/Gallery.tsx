"use client";
// The screenshots of a project in an old photo viewer: a big picture, what it shows, a strip of small ones and a pager.
// The picture and the small ones are links to the image files, so without JS (and with a new tab) they still open.
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { Button, ChevronLeftIcon, ChevronRightIcon, PlayIcon, VisuallyHidden } from "@niloodev/frog-ui";
import { inline } from "@/components/content/Blocks";
import { SMALL, matches, prefersReduced } from "@/hooks/env";
import type { Shot, ShotSet } from "./data";
import { Win } from "./Win";
import { useWm } from "./wm";

/** No modifier key: a click with one still opens the file in a new tab, and Alt + an arrow is still the browser's. */
const noModifier = (e: MouseEvent | KeyboardEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

/** The small pictures. It keeps the current one in view, also when the window comes back from the shelf. */
function Strip({ shots, at, label, show }: { shots: Shot[]; at: number; label: string; show: (to: number) => void }) {
  const list = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    // The list always has one item per print. Only it moves: scrollIntoView would also move the desk.
    const box = list.current!;
    const item = box.children[at] as HTMLElement;
    box.scrollLeft = item.offsetLeft - (box.clientWidth - item.offsetWidth) / 2;
    // The arrows also move the focus, when it is in the list.
    if (box.contains(document.activeElement)) item.querySelector("a")?.focus({ preventScroll: true });
  }, [at]);
  return (
    <ul className="gal__strip" role="list" aria-label={label} ref={list}>
      {shots.map((s, i) => (
        <li key={s.id}>
          <a
            className="gal__thumb"
            href={s.src}
            aria-current={i === at ? "true" : undefined}
            onClick={(e) => {
              if (!noModifier(e)) return;
              e.preventDefault();
              show(i);
            }}
          >
            <Image src={s.src} width={s.width} height={s.height} alt="" sizes="128px" />
            <span className="gal__name">{s.caption}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** A short silent video over its print. It loads and plays only while it is on screen, and never by itself with reduced motion. */
function Clip({ files, play, pause }: { files: string[]; play: string; pause: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const stopped = useRef(false); // by the visitor: it stays so when the window comes back
  useEffect(() => {
    const v = video.current!;
    stopped.current = prefersReduced();
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (!stopped.current) v.play().catch(() => {}); // refused (battery saver): the print stays, with its button
    });
    seen.observe(v);
    return () => seen.disconnect();
  }, []);
  return (
    <>
      <video ref={video} className="gal__clip" muted loop playsInline preload="none" aria-hidden="true" onPlaying={() => setOn(true)} onPause={() => setOn(false)}>
        {files.map((f) => (
          <source key={f} src={f} type={`video/${f.split(".").pop()}`} />
        ))}
      </video>
      <Button
        size="sm"
        variant="secondary"
        className="gal__play"
        onClick={() => {
          stopped.current = on;
          if (on) video.current!.pause();
          else video.current!.play().catch(() => {});
        }}
      >
        {on ? null : <PlayIcon size={14} />} {on ? pause : play}
      </Button>
    </>
  );
}

export function Gallery({ id, set, order, action }: { id: string; set: ShotSet; order: number; action?: ReactNode }) {
  const { st, api, ui, refit } = useWm();
  const [at, setAt] = useState(0);
  // What a screen reader hears after a change. Empty when the focus moved to a small picture: its name was just read.
  const [said, setSaid] = useState("");
  const { shots } = set;
  const shot = shots[at];
  const maxed = st.max === id;

  // It goes around, so neither button is ever disabled under the finger or the focus.
  const show = (to: number, quiet = false) => {
    const next = (to + shots.length) % shots.length;
    setAt(next);
    setSaid(quiet ? "" : `${next + 1} ${ui.of} ${shots.length}. ${shots[next].caption}`);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step || !noModifier(e) || st.shade[id]) return;
    e.preventDefault();
    show(at + step, !!(e.target as Element).closest(".gal__strip"));
  };

  return (
    <Win
      id={id}
      title={ui.shotsDir}
      order={order}
      flush
      fixed
      className="win--gallery"
      onKeyDown={onKeyDown}
      footer={
        <span className="pager">
          <Button size="sm" variant="ghost" aria-label={ui.prevShot} onClick={() => show(at - 1)}>
            <ChevronLeftIcon size={14} /> {ui.prevPart}
          </Button>
          <span className="pager__count">
            {at + 1} {ui.of} {shots.length}
          </span>
          <Button size="sm" variant="ghost" aria-label={ui.nextShot} onClick={() => show(at + 1)}>
            {ui.nextPart} <ChevronRightIcon size={14} />
          </Button>
        </span>
      }
    >
      <div className="gal">
        <div className="gal__frame">
          <a
            className="gal__stage"
            href={shot.src}
            onClick={(e) => {
              if (!noModifier(e)) return;
              e.preventDefault();
              // On a phone the whole desk is hardly bigger: the file itself is what can be zoomed with the fingers.
              // In a new tab, so that closing it comes back to this same print.
              if (matches(SMALL)) open(shot.src, "_blank", "noopener");
              else api.max(id);
            }}
          >
            <VisuallyHidden>{maxed ? ui.shrink : ui.enlarge}: </VisuallyHidden>
            {/* A new element per print: while one loads, the one before it does not stay under the new caption. */}
            <Image key={shot.src} src={shot.src} width={shot.width} height={shot.height} alt={shot.alt} sizes={maxed ? "100vw" : "(max-width: 700px) 100vw, 50vw"} loading="eager" onLoad={refit} />
          </a>
          {shot.clip ? <Clip key={shot.id} files={shot.clip} play={ui.playClip} pause={ui.pauseClip} /> : null}
        </div>
        {/* Every caption takes the same cell, so the tallest one sets the height and the buttons never move. */}
        <div className="gal__caps">
          {shots.map((s, i) => (
            <div key={s.id} className={"gal__cap" + (i === at ? " is-on" : "")}>
              <p className="gal__text">{s.caption}</p>
              <p className="gal__meta">
                <span>{set.version}</span>
                <span>
                  {ui.captured} <time dateTime={set.captured.iso}>{set.captured.text}</time>
                </span>
                {s.note ? <span>{inline(s.note, "note", ui.newTab)}</span> : null}
              </p>
            </div>
          ))}
        </div>
        <VisuallyHidden role="status">{said}</VisuallyHidden>
        {action ? <p className="gal__action">{action}</p> : null}
        <Strip shots={shots} at={at} label={ui.shots} show={show} />
      </div>
    </Win>
  );
}
