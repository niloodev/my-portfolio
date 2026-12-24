import { describe, expect, it } from "vitest";
import { type Action, disk, initial, memory, open, PROBLEMS, type Problem, reduce, START, type State } from "@/lib/devland/story";

const run = (...actions: Action[]) => actions.reduce<State>(reduce, initial);
const solve = (p: Problem): Action[] => [{ go: p }, "looked", "yes", "done", ...(p === "sessions" ? (["yes", "done"] as const) : [])];

describe("devland.3d story", () => {
  it("changes nothing without a yes, whatever the visitor does", () => {
    const moves: Action[] = [...PROBLEMS.map((go) => ({ go })), "looked", "no", "done"];
    let states: State[] = [initial];
    for (let depth = 0; depth < 5; depth++) states = states.flatMap((s) => moves.map((m) => reduce(s, m)));
    expect(states.every((s) => s.world === START)).toBe(true);
  });

  it("accepts a yes only while it asks, and only once", () => {
    expect(run("yes")).toBe(initial);
    expect(run({ go: "ram" }, "yes").world).toBe(START);
    const once = run({ go: "containers" }, "looked", "yes");
    expect(reduce(once, "yes")).toBe(once);
  });

  it("asks before leaving, and only at the end", () => {
    expect(run("offer")).toBe(initial);
    const end = run(...(["ram", "disk", "sessions"] as const).flatMap(solve)), asked = reduce(end, "offer");
    expect(asked).toMatchObject({ phase: "asking", ask: "leave" });
    expect(reduce(asked, "no")).toEqual(end);
    expect(reduce(asked, "yes")).toEqual({ ...end, phase: "left" });
  });

  it("ends after every problem is solved, in any order", () => {
    for (const order of [["ram", "disk", "sessions"], ["sessions", "containers", "ram", "disk"], ["disk", "containers", "sessions", "ram"]] as Problem[][]) {
      const end = run(...order.flatMap(solve));
      expect(end.phase).toBe("end");
      expect(open(end.world)).toEqual([]);
      expect(memory(end.world)).toBeLessThan(0.3);
    }
  });

  it("stops the containers along with WSL, but not the other way around", () => {
    expect(open(run(...solve("ram")).world)).toEqual(["disk", "sessions"]);
    expect(open(run(...solve("containers")).world)).toEqual(["ram", "disk", "sessions"]);
  });

  it("asks the two things about the sessions one at a time", () => {
    const first = run({ go: "sessions" }, "looked");
    expect(first.ask).toBe("close");
    // a no to the first does not take the second away, and the problem stays there
    const second = reduce(first, "no");
    expect(second).toMatchObject({ phase: "asking", ask: "note", world: START });
    const noted = [("yes" as const), ("done" as const)].reduce<State>(reduce, second);
    expect(noted.world).toMatchObject({ idle: true, noted: true });
    expect(open(noted.world)).toContain("sessions");
    // coming back, it does not ask again what is already done
    const later = (["looked", "yes", "done"] as const).reduce<State>(reduce, reduce(noted, { go: "sessions" }));
    expect(later).toMatchObject({ phase: "free", world: { idle: false, noted: true } });
  });

  it("leaves a refused problem to be tried again", () => {
    const no = run({ go: "ram" }, "looked", "no");
    expect(no).toEqual(initial);
    expect(reduce(no, { go: "ram" }).phase).toBe("looking");
  });

  it("takes each solved problem off the bars", () => {
    expect([memory(START), disk(START)].every((k) => k > 0.9)).toBe(true);
    expect(disk(run(...solve("disk")).world)).toBeLessThan(0.5);
    expect(memory(run(...solve("disk")).world)).toBe(memory(START));
  });
});
