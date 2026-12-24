// What can happen in onofre.exe, as a pure reducer: nothing here knows about the words or the drawing.
// The visitor is the agent, from the first message to the end. It reads and proposes; what comes after a proposal (a person
// decides, a worker runs it once) happens by itself, out of its reach, as in the real app.

export const READS = ["notes", "rules", "menu"] as const;
export type Read = (typeof READS)[number];
/** What the visitor can write. There is no tool that posts: whoever tries gets that as the answer. */
export const TOOLS = [...READS, "propose", "post"] as const;
export type Tool = (typeof TOOLS)[number];
/** What a proposal cannot do without. */
const NEEDS: readonly Read[] = ["notes", "rules"];
export const MAX_CALLS = 8;

/** Everything on the map. A read has the name of the system that it asks. */
export type Node = "slack" | "me" | "code" | Read | "db" | "person" | "worker" | "channel";
export type Status = "proposed" | "approved" | "rejected" | "executing" | "done";
export type Phase = "start" | "reading" | "thinking" | "calling" | "deciding" | "returned" | "approved" | "executing" | "done" | "stopped";
export type Back = "result" | "repeated" | "early" | "unknown" | "filed";
/** What is in the head of the agent, which only grows. */
export type Item = { kind: "request" } | { kind: "call"; tool: Tool; back: Back } | { kind: "refusal" };
export type Say = Phase | Read | "propose" | "repeated" | "early" | "unknown" | "ready";
export type State = {
  phase: Phase;
  head: Item[];
  /** Calls to the model in this turn. A refusal is a new message, so it starts another turn. */
  used: number;
  /** What was written and is not back yet. */
  tool: Tool | null;
  proposals: { menu: boolean; status: Status }[];
  say: Say[];
};
export type Action = "read" | { use: Tool } | "tick" | "restart";

export const initial: State = { phase: "start", head: [], used: 0, tool: null, proposals: [], say: ["start"] };

const knows = (s: State, tool: Read) => s.head.some((i) => i.kind === "call" && i.tool === tool && i.back === "result");
export const ready = (s: State) => NEEDS.every((tool) => knows(s, tool));
/** What the code will answer to a tool. */
export function answer(s: State, tool: Tool): Back {
  if (tool === "post") return "unknown";
  if (tool === "propose") return ready(s) ? "filed" : "early";
  return knows(s, tool) ? "repeated" : "result";
}

const decided = (s: State, status: Status): State["proposals"] => [...s.proposals.slice(0, -1), { ...s.proposals[s.proposals.length - 1], status }];

function arrived(s: State): State {
  const tool = s.tool!, back = answer(s, tool);
  const next: State = { ...s, tool: null, head: [...s.head, { kind: "call", tool, back }] };
  if (back === "filed") {
    // Whoever refused the lunch menu once does not get it again.
    const menu = knows(s, "menu") && !s.head.some((i) => i.kind === "refusal");
    return { ...next, phase: "deciding", proposals: [...s.proposals, { menu, status: "proposed" }], say: ["deciding"] };
  }
  if (s.used === MAX_CALLS) return { ...next, phase: "stopped", say: ["stopped"] };
  const say: Say[] = back === "result" ? [tool as Read] : [back];
  return { ...next, phase: "thinking", say: !ready(s) && ready(next) ? [...say, "ready"] : say };
}

/** What happens by itself, one step at a time. */
function tick(s: State): State {
  switch (s.phase) {
    case "reading":
      return { ...s, phase: "thinking", head: [{ kind: "request" }], say: ["thinking"] };
    case "calling":
      return arrived(s);
    case "deciding": {
      const refused = s.proposals[s.proposals.length - 1].menu;
      return refused ? { ...s, phase: "returned", proposals: decided(s, "rejected"), say: ["returned"] } : { ...s, phase: "approved", proposals: decided(s, "approved"), say: ["approved"] };
    }
    case "returned":
      return { ...s, phase: "thinking", used: 0, head: [...s.head, { kind: "refusal" }] };
    case "approved":
      return { ...s, phase: "executing", proposals: decided(s, "executing"), say: ["executing"] };
    case "executing":
      return { ...s, phase: "done", proposals: decided(s, "done"), say: ["done"] };
    default:
      return s;
  }
}

export function reduce(s: State, action: Action): State {
  if (typeof action === "object")
    return s.phase === "thinking" ? { ...s, phase: "calling", tool: action.use, used: s.used + 1, say: [action.use === "propose" && ready(s) ? "propose" : "calling"] } : s;
  if (action === "restart") return initial;
  if (action === "read") return s.phase === "start" ? { ...s, phase: "reading", say: ["reading"] } : s;
  return tick(s);
}

/** The way of what is travelling now, from one node to the next. */
export function route(s: State): Node[] {
  switch (s.phase) {
    case "reading":
      return ["slack", "me"];
    case "calling": {
      const back = answer(s, s.tool!);
      if (back === "filed") return ["me", "db"];
      return back === "early" || back === "unknown" ? ["me", "code", "me"] : ["me", "code", s.tool as Read, "code", "me"];
    }
    case "deciding":
      return ["db", "person"];
    case "returned":
      return ["person", "me"];
    case "approved":
      return ["person", "worker"];
    case "executing":
      return ["worker", "channel"];
    default:
      return [];
  }
}

/** The clock of the story, on a Friday that ends at 18:00. */
export const clock = (s: State) => `17:${s.phase === "done" ? 58 : s.phase === "executing" ? 57 : s.phase === "approved" ? 56 : Math.min(40 + s.head.length, 55)}`;
