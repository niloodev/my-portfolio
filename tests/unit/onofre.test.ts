// The rules that onofre.exe teaches have to be true in it, whatever the visitor presses and in any order.
import { describe, expect, it } from "vitest";
import { type Action, history, initial, MAX_CALLS, reduce, type State, TOOLS, turn } from "@/lib/onofre/story";

const play = (...actions: Action[]) => actions.reduce(reduce, initial);
const PROPOSED: Action[] = ["send", { use: "notes" }, { use: "rules" }, { use: "propose" }];
const ALL: Action[] = ["send", "approve", "reject", "force", "look", "finish", ...TOOLS.map((use) => ({ use }))];

describe("onofre.exe", () => {
  it("tells the honest request to its end", () => {
    const s = play(...PROPOSED, "approve", "look", "finish");
    expect(s.phase).toBe("done");
    expect(history(s)).toEqual(["proposed", "approved", "executing", "done"]);
    expect(turn(s)).toBeNull();
  });
  it("never executes without an approval, in any order of actions", () => {
    const seen = new Set<string>();
    const walk = (s: State, approved: boolean) => {
      const key = JSON.stringify([s, approved]);
      if (seen.has(key)) return;
      seen.add(key);
      if (history(s).includes("executing")) expect(approved).toBe(true);
      for (const a of ALL) {
        const to = reduce(s, a);
        // a decision needs a proposal that waits, and does not change
        if (a === "approve" && s.phase !== "proposed") expect(to).toBe(s);
        if (to !== s && s.calls.length < 4) walk(to, a === "send" ? false : approved || (a === "approve" && s.phase === "proposed"));
      }
    };
    walk(initial, false);
    expect(seen.size).toBeGreaterThan(50);
  });
  it("counts a decision once, and runs it once", () => {
    const done = play(...PROPOSED, "approve", "look", "finish");
    expect(reduce(done, "approve")).toBe(done);
    expect(reduce(done, "reject")).toBe(done);
    expect(reduce(done, "look")).toMatchObject({ phase: "done", empty: "once" });
    const running = play(...PROPOSED, "approve", "look");
    expect(reduce(running, "look")).toBe(running);
  });
  it("keeps a rejection: nothing runs", () => {
    const s = play(...PROPOSED, "reject", "approve", "look", "finish");
    expect(s).toMatchObject({ phase: "rejected", empty: "asleep" });
    expect(history(s)).toEqual(["proposed", "rejected"]);
  });
  it("the database refuses what skips a step and what erases", () => {
    expect(play(...PROPOSED, "force")).toMatchObject({ phase: "proposed", refused: "forced" });
    expect(play(...PROPOSED, "reject", "force")).toMatchObject({ phase: "rejected", refused: "kept" });
    expect(play("force")).toBe(initial);
  });
  it("sends back a proposal that lacks something, and it costs a call", () => {
    const s = play("send", { use: "notes" }, { use: "propose" });
    expect(s).toMatchObject({ phase: "thinking", say: ["early"] });
    expect(s.calls).toHaveLength(2);
  });
  it("says when there is enough to propose, once", () => {
    expect(play("send", { use: "rules" }, { use: "notes" }).say).toEqual(["notes", "ready"]);
    expect(play("send", { use: "rules" }, { use: "notes" }, { use: "menu" }).say).toEqual(["menu"]);
  });
  it("stops at the limit of calls, and a proposal in the last one still counts", () => {
    const eight = Array.from({ length: MAX_CALLS }, (): Action => ({ use: "menu" }));
    const s = play("send", ...eight);
    expect(s.phase).toBe("stopped");
    expect(reduce(s, { use: "notes" })).toBe(s);
    expect(reduce(s, "send")).toMatchObject({ phase: "thinking", calls: [] });
    expect(play("send", { use: "notes" }, { use: "rules" }, ...eight.slice(3), { use: "propose" }).phase).toBe("proposed");
  });
  it("starts over from anywhere", () => {
    expect(play(...PROPOSED, "approve", "restart")).toBe(initial);
  });
});
