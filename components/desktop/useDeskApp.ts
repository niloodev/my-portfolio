"use client";
// An app that takes the whole desk: devland.3d and onofre.exe. Its code is only asked for when the visitor opens it, and
// the windows only leave when the app says that it is ready.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentType, type RefObject } from "react";
import type { Visual } from "@/lib/content/types";
import type { Lang } from "@/lib/site";
import { useWm } from "./wm";

export type AppVisual = Extract<Visual, { kind: "scene" | "sim" }>;
export type AppProps<V extends AppVisual = AppVisual> = {
  v: V;
  lang: Lang;
  /** The windows are gone and the visitor is here. Before that it only gets ready. */
  on: boolean;
  onReady: () => void;
  /** It cannot run here (no WebGL, or the browser took it away). */
  onFail: () => void;
  onClose: () => void;
  /** The visitor goes on to the section that the app opens at its end. */
  onLeave: () => void;
};

type State = "off" | "loading" | "on" | "failed";
/** `returned` goes up when the visitor closes the app and stays on its screen. */
type Context = { state: State; returned: number; run: () => void };
export const DeskAppContext = createContext<Context>({ state: "off", returned: 0, run: () => {} });

/** The window that an app starts from: `main` is the button that opens it, and gets the focus back when the app closes. */
export function useAppWindow(id: string, main: RefObject<HTMLButtonElement | null>) {
  const context = useContext(DeskAppContext);
  const { returned } = context;
  const { api } = useWm();
  const seen = useRef(returned);
  useEffect(() => {
    if (seen.current === returned) return undefined;
    seen.current = returned;
    api.front(id);
    const timer = setTimeout(() => main.current?.focus({ preventScroll: true }), 120); // the window is powering on
    return () => clearTimeout(timer);
  }, [returned, api, id, main]);
  return context;
}

const load = (kind: AppVisual["kind"]): Promise<{ default: unknown }> => (kind === "scene" ? import("./Islands") : import("./Xray"));

export function useDeskApp(app: AppVisual | undefined) {
  const kind = app?.kind;
  const [state, setState] = useState<State>("off");
  const [returned, setReturned] = useState(0);
  const [App, setApp] = useState<ComponentType<AppProps> | null>(null);
  const now = useRef<State>("off");
  const visit = useRef(0);
  const go = useCallback((next: State) => {
    now.current = next;
    setState(next);
  }, []);
  const running = () => now.current === "on" || now.current === "loading";

  const run = useCallback(() => {
    if (!kind || running()) return;
    const mine = ++visit.current;
    go("loading");
    load(kind).then(
      (m) => mine === visit.current && setApp(() => m.default as ComponentType<AppProps>), // each app takes its own kind of visual
      () => mine === visit.current && go("failed"),
    );
  }, [go, kind]);
  const ready = useCallback(() => {
    if (now.current === "loading") go("on");
  }, [go]);
  const fail = useCallback(() => {
    visit.current++;
    go("failed");
  }, [go]);
  /** The stage went to another screen. */
  const quit = useCallback(() => {
    if (!running()) return;
    visit.current++;
    go("off");
  }, [go]);
  /** The windows of this screen come back. */
  const back = useCallback(() => {
    if (now.current !== "on") return;
    quit();
    setReturned((n) => n + 1);
  }, [quit]);

  const context = useMemo<Context>(() => ({ state, returned, run }), [state, returned, run]);
  return { state, App: state === "on" || state === "loading" ? App : null, ready, fail, quit, back, context };
}
