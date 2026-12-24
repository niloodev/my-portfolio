import { describe, expect, it } from "vitest";
import { content } from "@/lib/content";
import type { SimData } from "@/lib/content/types";
import { busy, initial, path, simReducer, type SimAction } from "@/lib/sim";

const v = content.visuals["/work/onofre-ai-sales-agent"].find((x) => x.kind === "sim") as SimData;
const reduce = simReducer(v);
const play = (...actions: SimAction[]) => actions.reduce(reduce, initial(v));
const texts = (s: ReturnType<typeof play>) => s.lines.map((l) => l.text.en);

describe("the approval simulator", () => {
  it("runs nothing until a person decides", () => {
    const s = play("run", "finish");
    expect(s.phase).toBe("proposed");
    expect(busy(s)).toBe(false);
    expect(s.lines.some((l) => l.status === "executing" || l.status === "done")).toBe(false);
    expect(play("run", "finish", "tick", "tick")).toEqual(s);
  });
  it("cannot be approved before there is a proposal", () => {
    expect(play("approve")).toEqual(play());
    expect(play("run", "tick", "approve")).toEqual(play("run", "tick"));
  });
  it("approved: the worker acts after the click, in order, once", () => {
    const s = play("run", "finish", "approve");
    expect(s.phase).toBe("approved"); // recorded at the click, before the worker
    const end = reduce(s, "finish");
    expect(end.lines.flatMap((l) => l.status ?? [])).toEqual(["proposed", "approved", "executing", "done"]);
  });
  it("rejected: nothing runs", () => {
    const s = play("run", "finish", "reject", "finish");
    expect(s.phase).toBe("rejected");
    expect(s.lines.flatMap((l) => l.status ?? [])).toEqual(["proposed", "rejected"]);
    expect(path(s.phase)).toEqual(["proposed", "rejected"]);
  });
  it("a second click changes nothing and says so, even while the worker runs", () => {
    for (const again of ["approve", "reject"] as const) {
      const mid = play("run", "finish", "approve", again);
      expect(mid.phase).toBe("approved");
      const end = reduce(mid, "finish");
      expect(end.phase).toBe("done");
      expect(texts(end).filter((x) => x === v.repeat.en)).toHaveLength(1);
      expect(end.lines.filter((l) => l.status === "done")).toHaveLength(1);
    }
    expect(play("run", "finish", "reject", "approve", "finish").phase).toBe("rejected");
  });
  it("runs again from a clean log, never in the middle of a run", () => {
    expect(play("run", "finish", "reject", "run")).toEqual(play("run"));
    expect(play("run", "tick", "run")).toEqual(play("run", "tick"));
  });
});
