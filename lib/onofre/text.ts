import type { Localized } from "@/lib/content/language";
import type { Back, Node, Read, Say, Status, Tool } from "./story";

export type SimText = {
  /** Always on screen: this is a simulation. */
  note: string;
  lead: string;
  labels: Record<
    "open" | "loading" | "failed" | "read" | "head" | "tools" | "team" | "unread" | "calls" | "asking" | "asked" | "reading" | "sleeping" | "working" | "empty" | "yourself" | "again" | "leave" | "yes" | "no" | "request",
    string
  >;
  /** The two areas around the agent. */
  zones: Record<"outside" | "beyond", string>;
  nodes: Record<Node, { name: string; what: string }>;
  states: Record<Status, string>;
  /** What the agent knows before anything arrives. */
  rules: { tag: string; text: string };
  ask: string;
  tools: Record<Tool, { name: string; what: string }>;
  results: Record<Read, string>;
  backs: Record<Exclude<Back, "result" | "filed">, string>;
  drafts: Record<"clean" | "menu", string>;
  /** What people say: who waits for the summary, and who decides. */
  thanks: string;
  refusal: string;
  approval: string;
  loop: string;
  says: Record<Say, string>;
};
/** `to` is the section that the end of the story opens. */
export type SimData = Localized<SimText> & { to: string };
