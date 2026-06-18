"use client";

import { useEffect } from "react";
import { sceneState } from "./sceneState";

const SECTION_IDS = ["hero", "whoami", "work", "projects", "stacks", "contact"];

type Fx = { el: HTMLElement; win: boolean; state: "hidden" | "shown"; lockUntil?: number };

type Screen = {
  sec: HTMLElement;
  screen: HTMLElement;
  inner: HTMLElement;
  flash: HTMLElement;
  id: string;
  overflow: number;
  fit: number;
  lead: number;
  tail: number;
  fx: Fx[] | null;
  pw: number;
  from: number;
  target: number;
  t0: number;
};

type Seg = { start: number; len: number };

function revealOnScroll(): () => void {
  const items = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        const delay = Number(el.dataset.delay || 0);
        window.setTimeout(() => el.classList.add("is-visible"), delay);
        observer.unobserve(el);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );
  items.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}

function crtVisual(pw: number) {
  pw = Math.max(0, Math.min(1, pw));
  if (pw <= 0.12) {
    const k = pw / 0.12;
    return { sx: 1.0 + (1 - k) * 0.22, sy: 0.0025 + k * 0.03, bright: 1 + (1 - k) * 3.4, line: 1 - k };
  }
  const k = (pw - 0.12) / 0.88;
  const e = 1 - Math.pow(1 - k, 3);
  return { sx: 1.0 + (1 - k) * 0.05, sy: 0.032 + e * (1 - 0.032), bright: 1 + (1 - k) * 0.85, line: 0 };
}

function buildStage(): () => void {
  const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
    (el): el is HTMLElement => Boolean(el)
  );
  if (sections.length < 2) return revealOnScroll();

  const header = document.querySelector<HTMLElement>("header");
  const HP = header?.offsetHeight || 44;
  const headerStyle = header?.getAttribute("style") || "";
  if (header) Object.assign(header.style, { position: "fixed", top: "0", left: "0", right: "0" });

  const parent = sections[0].parentNode as HTMLElement;
  const placeholders = sections.map((sec) => {
    const ph = document.createComment("section-anchor");
    sec.parentNode?.insertBefore(ph, sec);
    return ph;
  });

  const track = document.createElement("div");
  track.id = "scroll-track";
  Object.assign(track.style, { position: "relative", zIndex: "10" });
  const stage = document.createElement("div");
  stage.id = "scroll-stage";
  Object.assign(stage.style, { position: "sticky", top: "0", height: "100vh", overflow: "hidden" });
  parent.insertBefore(track, placeholders[0]);
  track.appendChild(stage);

  const screens: Screen[] = sections.map((sec) => {
    const screen = document.createElement("div");
    Object.assign(screen.style, {
      position: "absolute",
      inset: "0",
      overflow: "hidden",
      transformOrigin: "50% 50%",
      willChange: "transform,filter",
      visibility: "hidden",
    });
    const inner = document.createElement("div");
    Object.assign(inner.style, { position: "absolute", left: "0", right: "0", top: `${HP}px`, willChange: "transform" });
    sec.style.minHeight = "0";
    inner.appendChild(sec);
    screen.appendChild(inner);
    const flash = document.createElement("div");
    Object.assign(flash.style, {
      position: "absolute",
      left: "0",
      right: "0",
      top: "50%",
      height: "3px",
      transform: "translateY(-50%)",
      background: "rgba(225,255,238,.92)",
      boxShadow: "0 0 22px 5px rgba(120,255,180,.6)",
      opacity: "0",
      pointerEvents: "none",
      zIndex: "6",
    });
    screen.appendChild(flash);
    stage.appendChild(screen);
    return {
      sec,
      screen,
      inner,
      flash,
      id: sec.id,
      overflow: 0,
      fit: 1,
      lead: 0,
      tail: 0,
      fx: null,
      pw: 0,
      from: 0,
      target: 0,
      t0: 0,
    };
  });

  const contactIdx = SECTION_IDS.indexOf("contact");
  sceneState.contactIdx = contactIdx;
  sceneState.hasStage = true;

  screens.forEach((s, i) => {
    if (i === 0) {
      s.fx = null;
      return;
    }
    s.fx = Array.from(s.sec.querySelectorAll<HTMLElement>(".reveal")).map((el) => ({
      el,
      win: Boolean(el.matches(".tcard,.pcard") || el.querySelector(".tcard,.pcard")),
      state: "hidden",
    }));
    s.fx.forEach((f) => {
      f.el.style.opacity = "0";
    });
  });

  const ON_MS = 230;
  const OFF_MS = 140;
  const SWAP_DELAY = 70;

  const fxIn = (f: Fx, idx: number) => {
    const el = f.el;
    const name = f.win ? "crt-on" : "glitch-in";
    const dur = f.win ? 560 : 720;
    const ease = f.win ? "cubic-bezier(.2,.72,.3,1)" : "linear";
    el.style.opacity = "1";
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = `${name} ${dur}ms ${ease} ${Math.min(idx * 55, 320)}ms both`;
  };
  const fxOut = (f: Fx) => {
    const el = f.el;
    const name = f.win ? "crt-off" : "glitch-out";
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = `${name} ${f.win ? 300 : 480}ms ${f.win ? "ease-in" : "linear"} both`;
  };

  let segs: Seg[] = [];
  let trackLen = 0;
  let committed: number | null = null;
  let prevActive: number | null = null;

  const trackTop = () => track.getBoundingClientRect().top + window.scrollY;

  const measure = () => {
    const VH = window.innerHeight;
    const usable = VH - HP;
    let cursor = 0;
    segs = [];
    screens.forEach((s, i) => {
      if (i === 0) {
        s.overflow = 0;
        s.fit = 1;
        s.sec.style.minHeight = "0";
        s.sec.style.height = `${usable}px`;
        const hero = s.sec.querySelector<HTMLElement>(":scope > div");
        if (hero) {
          hero.style.minHeight = "0";
          hero.style.height = `${usable}px`;
          hero.style.overflow = "hidden";
        }
        Object.assign(s.inner.style, { top: `${HP}px`, bottom: "auto", height: `${usable}px`, display: "block" });
        s.inner.style.transform = "none";
        const len0 = Math.round(VH * 0.85);
        segs.push({ start: cursor, len: len0 });
        cursor += len0;
        return;
      }
      s.sec.style.minHeight = "0";
      const ch = s.sec.offsetHeight;
      const isLong = ch > usable + 4;
      if (isLong) {
        s.overflow = ch - usable;
        s.fit = 1;
        s.lead = Math.round(VH * 0.5);
        s.tail = Math.round(VH * 0.4);
        Object.assign(s.inner.style, { top: `${HP}px`, bottom: "auto", height: "auto", display: "block" });
      } else {
        s.overflow = 0;
        s.lead = 0;
        s.tail = 0;
        s.fit = ch > usable ? (usable / ch) * 0.97 : 1;
        Object.assign(s.inner.style, {
          top: `${HP}px`,
          bottom: "0",
          height: "auto",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        });
      }
      const len = s.overflow > 0 ? s.lead + s.overflow + s.tail : Math.round(VH * 1.0);
      segs.push({ start: cursor, len });
      cursor += len;
    });
    trackLen = cursor;
    track.style.height = `${cursor + VH}px`;
  };

  const apply = (now?: number) => {
    if (!segs.length) return;
    now = now || performance.now();
    const y = Math.max(0, Math.min(trackLen, window.scrollY - trackTop()));
    let raw = 0;
    for (let i = 0; i < segs.length; i++) if (y >= segs[i].start) raw = i;
    const GUARD = 6;
    let active = committed == null ? raw : committed;
    if (raw > active && y >= segs[raw].start + GUARD) active = raw;
    else if (raw < active && y <= segs[active].start - GUARD) active = raw;
    committed = active;
    const seg = segs[active];
    const mid = Math.max(0, Math.min(1, (y - seg.start) / Math.max(1, seg.len)));

    if (prevActive === null) {
      screens.forEach((s, i) => {
        s.pw = i === active ? 1 : 0;
        s.from = s.pw;
        s.target = s.pw;
        s.t0 = 0;
        s.screen.style.visibility = i === active ? "visible" : "hidden";
      });
      prevActive = active;
    } else if (active !== prevActive) {
      const prev = screens[prevActive];
      if (prev) {
        prev.from = prev.pw;
        prev.target = 0;
        prev.t0 = now;
        if (prev.fx) prev.fx.forEach((f) => {
          if (f.state === "shown") {
            fxOut(f);
            f.state = "hidden";
          }
        });
      }
      const cur = screens[active];
      cur.from = cur.pw;
      cur.target = 1;
      cur.t0 = now + SWAP_DELAY;
      cur.screen.style.visibility = "visible";
      prevActive = active;
    }

    screens.forEach((s, i) => {
      const dur = s.target === 1 ? ON_MS : OFF_MS;
      const k = s.t0 ? Math.max(0, Math.min(1, (now! - s.t0) / dur)) : 1;
      s.pw = s.from + (s.target - s.from) * k;
      if (s.target === 0 && k >= 1) {
        s.screen.style.visibility = "hidden";
        return;
      }
      s.screen.style.visibility = "visible";
      const isHero = i === 0;
      const v = isHero ? crtVisual(s.pw) : { sx: 1, sy: 1, bright: 1, line: 0 };
      s.screen.style.transform = `scaleX(${v.sx.toFixed(4)}) scaleY(${v.sy.toFixed(4)})`;
      s.screen.style.filter = v.bright === 1 ? "none" : `brightness(${v.bright.toFixed(3)})`;
      s.flash.style.opacity = isHero ? v.line.toFixed(3) : "0";
      s.flash.style.transform = `translateY(-50%) scaleX(${(1 + v.line * 0.45).toFixed(3)})`;
      if (i === active && s.overflow > 0) {
        const yl = y - segs[i].start;
        const tr = Math.max(0, Math.min(s.overflow, yl - s.lead));
        s.inner.style.transform = `translateY(${(-tr).toFixed(1)}px)`;
      } else if (s.overflow === 0 && !isHero) {
        s.inner.style.transform = `scale(${s.fit.toFixed(4)})`;
      }
    });

    const act = screens[active];
    if (act && act.fx) {
      const VH = window.innerHeight;
      let batch = 0;
      act.fx.forEach((f) => {
        if (f.lockUntil && now! < f.lockUntil) return;
        const r = f.el.getBoundingClientRect();
        if (f.state === "hidden") {
          if (r.height > 0 && r.top < VH * 0.92 && r.bottom > VH * 0.04) {
            fxIn(f, batch++);
            f.state = "shown";
            f.lockUntil = now! + 820;
          }
        } else if (r.bottom < -VH * 0.04 || r.top > VH * 1.04) {
          fxOut(f);
          f.state = "hidden";
          f.lockUntil = now! + 560;
        }
      });
    }

    sceneState.activeIdx = active;
    const n = screens.length;
    sceneState.sceneT = n > 1 ? (active + mid) / (n - 1) : 0;
  };

  measure();
  apply();

  let lastH = -1;
  let raf = 0;
  const loop = () => {
    const h = window.innerHeight;
    if (h !== lastH) {
      lastH = h;
      measure();
    }
    apply(performance.now());
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  const direct = () => apply();
  const onResize = () => {
    measure();
    apply();
  };
  window.addEventListener("scroll", direct, { passive: true });
  window.addEventListener("wheel", direct, { passive: true });
  window.addEventListener("touchmove", direct, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  const t1 = window.setTimeout(onResize, 350);
  const t2 = window.setTimeout(onResize, 1200);

  const anchors = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
  const anchorHandlers: { a: HTMLAnchorElement; fn: (e: Event) => void }[] = [];
  anchors.forEach((a) => {
    const id = a.getAttribute("href")!.slice(1);
    const idx = SECTION_IDS.indexOf(id);
    if (idx < 0) return;
    const fn = (e: Event) => {
      e.preventDefault();
      const top = trackTop() + segs[idx].start + 14;
      window.scrollTo({ top, behavior: "smooth" });
    };
    a.addEventListener("click", fn);
    anchorHandlers.push({ a, fn });
  });

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", direct);
    window.removeEventListener("wheel", direct);
    window.removeEventListener("touchmove", direct);
    window.removeEventListener("resize", onResize);
    window.clearTimeout(t1);
    window.clearTimeout(t2);
    anchorHandlers.forEach(({ a, fn }) => a.removeEventListener("click", fn));
    screens.forEach((s, i) => {
      s.sec.removeAttribute("style");
      const hero = s.sec.querySelector<HTMLElement>(":scope > div");
      if (hero) hero.removeAttribute("style");
      parent.insertBefore(s.sec, placeholders[i]);
    });
    placeholders.forEach((ph) => ph.remove());
    track.remove();
    if (header) header.setAttribute("style", headerStyle);
    sceneState.hasStage = false;
  };
}

export function Experience() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      document.querySelectorAll<HTMLElement>(".reveal").forEach((el) => {
        el.style.opacity = "1";
      });
      return;
    }

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const mobile = window.innerWidth < 820 || (coarse && window.innerWidth < 1100);
    if (mobile) return revealOnScroll();

    return buildStage();
  }, []);

  return null;
}
