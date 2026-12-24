// What can happen in devland.3d, as a pure reducer: nothing here knows about three.js or about the words on screen.
// The visitor picks a problem in any order; the frog looks by itself, but the world only changes after a yes.

export const PROBLEMS = ["ram", "containers", "disk", "sessions"] as const;
export type Problem = (typeof PROBLEMS)[number];
export type Ask = "shutdown" | "stop" | "clean" | "close" | "note";
/** The last request is about the page itself, not about the computer of the story. */
export type Request = Ask | "leave";
/** The island where each problem is. */
export const HOME = { ram: "dev", containers: "dev", disk: "dev", sessions: "agents" } as const satisfies Record<Problem, string>;
/** What is still weighing on the computer. */
export type World = { wsl: boolean; containers: boolean; cache: boolean; idle: boolean; noted: boolean };
export type Phase = "free" | "looking" | "asking" | "doing" | "end" | "left";
export type State = { world: World; phase: Phase; at: Problem | null; ask: Request | null };
export type Action = { go: Problem } | "looked" | "yes" | "no" | "done" | "enough" | "offer" | "again";

export const ASKS: Record<Problem, Ask[]> = { ram: ["shutdown"], containers: ["stop"], disk: ["clean"], sessions: ["close", "note"] };
/** Asks that the app takes as dangerous: the visitor has to hold the button. */
export const DANGER: readonly Request[] = ["shutdown", "clean"];

export const START: World = { wsl: true, containers: true, cache: true, idle: true, noted: false };
export const initial: State = { world: START, phase: "free", at: null, ask: null };

const DONE: Record<Ask, (w: World) => boolean> = {
  shutdown: (w) => !w.wsl, stop: (w) => !w.containers, clean: (w) => !w.cache, close: (w) => !w.idle, note: (w) => w.noted,
};
const EFFECT: Record<Ask, Partial<World>> = {
  shutdown: { wsl: false, containers: false }, // the containers run inside WSL
  stop: { containers: false }, clean: { cache: false }, close: { idle: false }, note: { noted: true },
};

/** A note is extra: the sessions are in order once the idle ones are closed. */
export const solved = (w: World, p: Problem) => DONE[ASKS[p][0]](w);
export const open = (w: World) => PROBLEMS.filter((p) => !solved(w, p));
/** How full the memory and the disk are, from 0 to 1. Only for the drawing: these are not measurements. */
export const memory = (w: World) => 0.2 + (w.wsl ? 0.36 : 0) + (w.containers ? 0.2 : 0) + (w.idle ? 0.2 : 0);
export const disk = (w: World) => (w.cache ? 0.95 : 0.3);

/** The next thing to ask about the same problem, or back to the visitor. */
const onward = (s: State): State => {
  const list = ASKS[s.at!], next = list.slice(list.indexOf(s.ask as Ask) + 1).find((a) => !DONE[a](s.world));
  if (next) return { ...s, phase: "asking", ask: next };
  return { ...s, phase: open(s.world).length ? "free" : "end", at: null, ask: null };
};

export function reduce(s: State, action: Action): State {
  if (typeof action === "object") return s.phase === "free" && !solved(s.world, action.go) ? { ...s, phase: "looking", at: action.go, ask: null } : s;
  switch (action) {
    case "looked":
      return s.phase === "looking" ? { ...s, phase: "asking", ask: ASKS[s.at!].find((a) => !DONE[a](s.world))! } : s;
    case "enough": // the visitor has decided about everything, and something stays as it was
      return s.phase === "free" ? { ...s, phase: "end" } : s;
    case "offer":
      return s.phase === "end" ? { ...s, phase: "asking", ask: "leave" } : s;
    case "yes":
      if (s.ask === "leave") return { ...s, phase: "left", ask: null };
      return s.phase === "asking" ? { ...s, phase: "doing", world: { ...s.world, ...EFFECT[s.ask!] } } : s;
    case "no":
      if (s.ask === "leave") return { ...s, phase: open(s.world).length ? "free" : "end", ask: null };
      return s.phase === "asking" ? onward(s) : s;
    case "done":
      return s.phase === "doing" ? onward(s) : s;
    case "again":
      return initial;
  }
}
