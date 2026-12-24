// What can happen in onofre.exe, as a pure reducer: nothing here knows about the words or the windows on screen.
// A request goes through the four parts of the agent, and only moves when the visitor works one of them. The rules are
// the ones of the real app: the model reads and proposes, a person decides once, and a worker runs what was approved, once.

export const PLACES = ["chat", "model", "db", "worker"] as const;
export type Place = (typeof PLACES)[number];
export const READS = ["notes", "rules", "menu"] as const;
export type Read = (typeof READS)[number];
/** Everything the model can ask for. There is no tool that posts and none that approves. */
export const TOOLS = [...READS, "propose"] as const;
export type Tool = (typeof TOOLS)[number];
/** What a proposal cannot do without. */
const NEEDS: readonly Read[] = ["notes", "rules"];
export const MAX_CALLS = 8;

export type Status = "proposed" | "approved" | "rejected" | "executing" | "done";
export type Phase = "ask" | "thinking" | "stopped" | Status;
/** One call to the model: the tool it asked for, and what the code gave back. */
export type Call = { tool: Tool; back: "result" | "repeated" | "early" | "filed" };
export type Say = "start" | "think" | Read | "repeated" | "early" | "ready" | "stopped" | "proposed" | "approved" | "rejected" | "executing" | "done" | "forced" | "kept" | "asleep" | "once";
export type State = {
  phase: Phase;
  calls: Call[];
  /** What Onofre says about the last thing that happened. */
  say: Say[];
  /** The last answer of a part that was pushed out of its turn. */
  refused: "forced" | "kept" | null;
  empty: "asleep" | "once" | null;
};
export type Action = "restart" | "send" | { use: Tool } | "approve" | "reject" | "force" | "look" | "finish";

export const initial: State = { phase: "ask", calls: [], say: ["start"], refused: null, empty: null };

const inStack = (calls: Call[], tool: Tool) => calls.some((c) => c.tool === tool);
export const ready = (s: State) => NEEDS.every((tool) => inStack(s.calls, tool));

function callModel(s: State, tool: Tool): State {
  const call = (back: Call["back"], ...say: Say[]): State => {
    const calls = [...s.calls, { tool, back }];
    if (back === "filed") return { ...s, phase: "proposed", calls, say };
    return calls.length === MAX_CALLS ? { ...s, phase: "stopped", calls, say: ["stopped"] } : { ...s, calls, say };
  };
  if (tool === "propose") return ready(s) ? call("filed", "proposed") : call("early", "early");
  if (inStack(s.calls, tool)) return call("repeated", "repeated");
  const now = ready(s), then = NEEDS.every((n) => n === tool || inStack(s.calls, n));
  return !now && then ? call("result", tool, "ready") : call("result", tool);
}

export function reduce(s: State, action: Action): State {
  const { phase } = s;
  if (typeof action === "object") return phase === "thinking" ? callModel(s, action.use) : s;
  switch (action) {
    case "restart":
      return initial;
    case "send":
      return phase === "ask" || phase === "stopped" ? { ...initial, phase: "thinking", say: ["think"] } : s;
    case "approve":
    case "reject": {
      if (phase !== "proposed") return s; // a decision counts once
      const status = action === "approve" ? "approved" : "rejected";
      return { ...s, phase: status, say: [status], refused: null, empty: null };
    }
    case "force": {
      if (!history(s).length) return s; // nothing is kept yet
      const refused = phase === "done" || phase === "rejected" ? "kept" : "forced";
      return { ...s, refused, say: [refused] };
    }
    case "look": {
      if (phase === "approved") return { ...s, phase: "executing", say: ["executing"], refused: null, empty: null };
      if (phase === "executing") return s; // it is taken: nobody else gets it
      const empty = phase === "done" ? "once" : "asleep";
      return { ...s, empty, say: [empty] };
    }
    case "finish":
      return phase === "executing" ? { ...s, phase: "done", say: ["done"] } : s;
  }
}

const PATH: Status[] = ["proposed", "approved", "executing", "done"];
/** The states the proposal went through, which the database only adds to. */
export function history({ phase }: State): Status[] {
  if (phase === "rejected") return ["proposed", "rejected"];
  return PATH.slice(0, PATH.indexOf(phase as Status) + 1);
}
/** Where the request is. */
export const at = ({ phase }: State): Place =>
  phase === "thinking" || phase === "stopped" ? "model" : phase === "proposed" || phase === "approved" ? "db" : phase === "executing" ? "worker" : "chat";
/** The part that makes it move on, if the story is not over. */
export const turn = ({ phase }: State): Place | null =>
  phase === "ask" || phase === "stopped" || phase === "proposed" ? "chat" : phase === "thinking" ? "model" : phase === "approved" || phase === "executing" ? "worker" : null;

const TIME: Record<Status, number> = { proposed: 50, approved: 56, rejected: 56, executing: 57, done: 58 };
/** The clock of the story, on a Friday that ends at 18:00. */
export const clock = (s: State | Status) => {
  if (typeof s === "string") return `17:${TIME[s]}`;
  return `17:${s.phase in TIME ? TIME[s.phase as Status] : s.phase === "ask" ? 40 : 41 + s.calls.length}`;
};
