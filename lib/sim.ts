// The approval simulator (onofre.exe) as a pure reducer: the same cycle as the real app, with nothing behind it.
// A proposal runs nothing until a person decides, a decision counts once, and only then a worker acts.
import type { SimData, SimStatus, T } from "@/lib/content/types";

export type SimPhase = "idle" | "reading" | SimStatus;
export type SimLine = { id: number; kind: "command" | "output" | "warning" | "success" | "error" | "dim"; text: T; status?: SimStatus };
export type SimState = { phase: SimPhase; lines: SimLine[]; /** Lines still to come, one per tick. */ queue: Omit<SimLine, "id">[] };
export type SimAction = "run" | "tick" | "finish" | "approve" | "reject";

const KIND: Record<SimStatus, SimLine["kind"]> = { proposed: "warning", approved: "output", executing: "output", done: "success", rejected: "error" };
const queued = (steps: SimData["steps"]) => steps.map((s) => ({ kind: s.status ? KIND[s.status] : ("output" as const), text: s.text, status: s.status }));
const push = (s: SimState, line: Omit<SimLine, "id">): SimState => ({
  ...s,
  phase: line.status ?? s.phase,
  lines: [...s.lines, { ...line, id: s.lines.length }],
});
const next = (s: SimState): SimState => (s.queue.length ? push({ ...s, queue: s.queue.slice(1) }, s.queue[0]) : s);

export const initial = (v: SimData): SimState => push({ phase: "idle", lines: [], queue: [] }, { kind: "dim", text: v.hint });
/** The states a proposal goes through, for the strip above the log. */
export const path = (phase: SimPhase): SimStatus[] => (phase === "rejected" ? ["proposed", "rejected"] : ["proposed", "approved", "executing", "done"]);
/** The script is running by itself: there is nothing to decide or to start again yet. */
export const busy = (s: SimState) => s.queue.length > 0;

export const simReducer =
  (v: SimData) =>
  (s: SimState, action: SimAction): SimState => {
    switch (action) {
      case "run":
        if (busy(s)) return s;
        return { ...push({ phase: "reading", lines: [], queue: [] }, { kind: "command", text: v.ask }), queue: queued(v.steps) };
      case "tick":
        return next(s);
      case "finish": {
        let all = s;
        while (busy(all)) all = next(all);
        return all;
      }
      default:
        if (s.phase === "idle" || s.phase === "reading") return s; // no proposal yet: nothing to decide
        if (s.phase !== "proposed") return push(s, { kind: "dim", text: v.repeat }); // the decision was already made
        // The decision itself is recorded at once; what follows it (the worker) comes line by line.
        return next({ ...s, queue: queued(v[action]) });
    }
  };
