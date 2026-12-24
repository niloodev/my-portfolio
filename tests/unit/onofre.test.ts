// The rules that onofre.exe teaches have to be true in it, whatever the visitor writes and in any order.
import { describe, expect, it } from "vitest";
import { type Action, clock, initial, MAX_CALLS, reduce, route, type State, type Tool, TOOLS } from "@/lib/onofre/story";
import { type Point, travel, wire, wireId, WIRES } from "@/lib/onofre/wires";

const run = (s: State, ...actions: Action[]) => actions.reduce(reduce, s);
/** The agent writes something and the code comes back with the answer. */
const write = (...tools: Tool[]): Action[] => tools.flatMap((use): Action[] => [{ use }, "tick"]);
const thinking = run(initial, "read", "tick");
const status = (s: State) => s.proposals.map((p) => p.status);

describe("onofre.exe", () => {
  it("reads, proposes, and only watches the rest", () => {
    const s = run(thinking, ...write("notes", "rules", "propose"));
    expect(s.phase).toBe("deciding");
    expect(run(s, "tick").phase).toBe("approved");
    expect(run(s, "tick", "tick").phase).toBe("executing");
    expect(run(s, "tick", "tick", "tick")).toMatchObject({ phase: "done", proposals: [{ menu: false, status: "done" }] });
    expect(run(s, "tick", "tick", "tick", "tick").phase).toBe("done");
  });
  it("nothing the agent writes approves, posts or hurries, in any order", () => {
    const seen = new Set<string>();
    const walk = (s: State) => {
      const key = JSON.stringify(s);
      if (seen.has(key) || s.head.length > 5) return;
      seen.add(key);
      for (const use of TOOLS) {
        const to = reduce(s, { use });
        if (s.phase !== "thinking") expect(to).toBe(s);
        expect(status(to)).toEqual(status(s)); // to write is never to change a proposal
        if (to !== s) walk(to);
      }
      const next = reduce(s, "tick");
      // what is executed was approved right before
      if (next.phase === "executing" && s.phase !== "executing") expect(s.phase).toBe("approved");
      if (next.phase === "approved" && s.phase !== "approved") expect(s.phase).toBe("deciding");
      if (next !== s) walk(next);
    };
    walk(thinking);
    expect(seen.size).toBeGreaterThan(100);
  });
  it("there is no tool that posts: whoever tries spends a call", () => {
    expect(run(thinking, ...write("post"))).toMatchObject({ phase: "thinking", used: 1, proposals: [], say: ["unknown"] });
  });
  it("sends back a proposal that lacks something", () => {
    expect(run(thinking, ...write("notes", "propose"))).toMatchObject({ phase: "thinking", used: 2, proposals: [], say: ["early"] });
  });
  it("what was read goes into the proposal, and a person may refuse it", () => {
    const asked = run(thinking, ...write("notes", "menu", "rules", "propose"));
    expect(asked.proposals).toEqual([{ menu: true, status: "proposed" }]);
    const back = run(asked, "tick", "tick");
    expect(back).toMatchObject({ phase: "thinking", used: 0, proposals: [{ menu: true, status: "rejected" }] });
    const end = run(back, ...write("propose"), "tick", "tick", "tick");
    expect(end).toMatchObject({ phase: "done", proposals: [{ status: "rejected" }, { menu: false, status: "done" }] });
  });
  it("says when there is enough to propose, once", () => {
    expect(run(thinking, ...write("rules", "notes")).say).toEqual(["notes", "ready"]);
    expect(run(thinking, ...write("rules", "notes", "notes")).say).toEqual(["repeated"]);
  });
  it("stops at the limit of calls, and a proposal in the last one still counts", () => {
    const s = run(thinking, ...write(...Array.from({ length: MAX_CALLS }, (): Tool => "post")));
    expect(s).toMatchObject({ phase: "stopped", used: MAX_CALLS });
    expect(reduce(s, { use: "notes" })).toBe(s);
    expect(run(thinking, ...write("notes", "rules", "post", "post", "post", "post", "post", "propose")).phase).toBe("deciding");
  });
  it("the clock never goes back, and starts over from anywhere", () => {
    let s = thinking, last = clock(initial);
    for (const a of [...write("notes", "menu", "post", "rules", "propose"), "tick", "tick", ...write("propose"), "tick", "tick", "tick"] as Action[]) {
      s = reduce(s, a);
      expect(clock(s) >= last, `${last} > ${clock(s)}`).toBe(true);
      last = clock(s);
    }
    expect(last).toBe("17:58");
    expect(reduce(s, "restart")).toBe(initial);
  });
});

describe("the lines of the map", () => {
  const drawn = new Set(WIRES.flatMap((w) => [wireId(w), wireId({ a: w.b, b: w.a })]));
  it("everything that travels has a line to go over", () => {
    const states = [run(initial, "read"), ...TOOLS.map((use) => run(thinking, { use })), run(thinking, ...write("notes", "rules"), { use: "propose" })];
    for (const start of [run(thinking, ...write("notes", "rules", "propose")), run(thinking, ...write("notes", "menu", "rules", "propose"))])
      states.push(start, run(start, "tick"), run(start, "tick", "tick"));
    for (const s of states) route(s).slice(1).forEach((b, i) => expect(drawn, `${s.phase} ${route(s)[i]} > ${b}`).toContain(`${route(s)[i]}-${b}`));
  });
  it("goes from edge to edge, straight when it can and with right angles when it cannot", () => {
    const a = { x: 0, y: 0, w: 10, h: 40 };
    expect(wire(a, { x: 30, y: 10, w: 10, h: 20 })).toEqual([[10, 20], [30, 20]]);
    expect(wire(a, { x: 30, y: 100, w: 10, h: 20 })).toEqual([[10, 20], [20, 20], [20, 110], [30, 110]]);
    expect(wire(a, { x: 0, y: 60, w: 10, h: 20 }, 0.5)).toEqual([[5, 40], [5, 50], [5, 60]]);
  });
  it("travels from 0 to 1, also when it goes back over the same line", () => {
    const line: Point[] = [[0, 0], [10, 0]];
    const way = travel(["me", "code", "me"], new Map([["me-code", line]]));
    expect(way.map((p) => p.at)).toEqual([[0, 0], [10, 0], [10, 0], [0, 0]]);
    expect(way.map((p) => p.offset)).toEqual([0, 0.5, 0.5, 1]);
  });
});
