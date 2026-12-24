"use client";
// Whether devland.3d is on. Its code (and three.js) is only asked for after a yes, and the windows only leave when the
// first picture of the scene is ready.
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ComponentType } from "react";
import type { IslandsProps } from "./Islands";

type State = "off" | "loading" | "on" | "failed";
/** `returned` goes up when the visitor closes the scene and stays on its screen. */
type Context = { state: State; returned: number; run: () => void };
export const IslandsContext = createContext<Context>({ state: "off", returned: 0, run: () => {} });
export const useIslandsContext = () => useContext(IslandsContext);

export function useIslands() {
  const [state, setState] = useState<State>("off");
  const [returned, setReturned] = useState(0);
  const [App, setApp] = useState<ComponentType<IslandsProps> | null>(null);
  const now = useRef<State>("off");
  const visit = useRef(0);
  const go = useCallback((next: State) => {
    now.current = next;
    setState(next);
  }, []);
  const running = () => now.current === "on" || now.current === "loading";

  const run = useCallback(() => {
    if (running()) return;
    const mine = ++visit.current;
    go("loading");
    import("./Islands").then(
      (m) => mine === visit.current && setApp(() => m.default),
      () => mine === visit.current && go("failed"),
    );
  }, [go]);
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
