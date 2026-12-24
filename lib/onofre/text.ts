import type { Localized } from "@/lib/content/language";
import type { Place, Read, Say, Status, Tool } from "./story";

export type SimText = {
  /** Always on screen: this is a simulation. */
  note: string;
  lead: string;
  labels: Record<
    | "open" | "loading" | "failed" | "said" | "you" | "verified" | "bot" | "channel" | "send" | "resend" | "inside" | "outside" | "calls" | "stack" | "next" | "missing" | "waiting" | "stopped" | "filed"
    | "approve" | "reject" | "number" | "nothing" | "force" | "erase" | "forced" | "kept" | "look" | "sleeping" | "returned" | "recorded" | "team" | "asleep" | "once" | "took" | "posted" | "yourTurn" | "again" | "leave" | "request" | "summary",
    string
  >;
  /** What each part is, in one sentence, and the rule it follows as code. */
  windows: Record<Place, { file: string; what: string; code: string; why: string }>;
  states: Record<Status, string>;
  /** Who moved the proposal to each state. */
  by: Record<Status, string>;
  /** Who is waiting for the summary: before the request, and at each end. */
  team: Record<"before" | "done" | "rejected", string>;
  ask: string;
  /** What the model gets in every call, before anything that was read. */
  fixed: Record<"rules" | "tools" | "request", { tag: string; text: string }>;
  tools: Record<Tool, { name: string; what: string }>;
  results: Record<Read | "repeated" | "early", string>;
  resultTag: string;
  proposal: string;
  draft: string;
  says: Record<Say, string>;
};
/** `to` is the section that the end of the story opens. */
export type SimData = Localized<SimText> & { to: string };
