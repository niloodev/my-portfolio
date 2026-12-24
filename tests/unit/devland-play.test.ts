import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HOLD, holdable } from "@/lib/devland/hold";
import { createPlay, type View, type Words } from "@/lib/devland/play";
import type { Devland } from "@/lib/devland/scene";

const words: Words = {
  hello: "hello", found: { ram: "ram", containers: "containers", disk: "disk", sessions: "sessions" },
  done: { shutdown: "off", stop: "stopped", clean: "clean", close: "closed", note: "noted" },
  refused: { shutdown: "no", stop: "no", clean: "no", close: "no", note: "no", leave: "staying" },
  together: "both", sessions: ["idle", "idle", "idle", "waiting"], card: "new", robot: "robot", board: "board", pet: ["aw"], bug: "bug", duck: "duck", never: "never", rest: "rest", end: "end", offer: "offer",
};
/** A scene where everything takes time: `tick` ends what is going on, and `set` drops it, as in the real one. */
function stage() {
  let going: (() => void)[] = [], boxes = 6, clock = 0;
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  const later = <T>(v: T) => new Promise<T>((done) => going.push(() => done(v)));
  const scene = {
    set: vi.fn(() => { going = []; boxes = 6; }), far: vi.fn(), freeze: vi.fn(), talk: vi.fn(), hint: vi.fn(),
    wait: () => later(undefined), go: vi.fn(() => later(undefined)), scan: () => later(undefined), act: vi.fn(() => later(undefined)),
    eat: vi.fn(() => later(--boxes > 0)), react: () => later(undefined), cheer: () => later(undefined), look: () => later(undefined), pet: () => later(undefined), snap: () => later(undefined),
  };
  let view = {} as View;
  const leave = vi.fn();
  const play = createPlay(scene as unknown as Devland, words, (v) => (view = v), leave);
  const tick = async (times = 1) => {
    for (let i = 0; i < times; i++) {
      const now = going;
      going = [];
      clock += 1000;
      now.forEach((f) => f());
      await new Promise((r) => setTimeout(r));
    }
  };
  play.start();
  return { play, scene, leave, tick, view: () => view, pass: (ms: number) => (clock += ms) };
}

describe("devland.3d play", () => {
  afterEach(() => void vi.restoreAllMocks());

  it("shows the card only after looking, and acts only after a yes", async () => {
    const { play, scene, tick, view } = stage();
    void play.go("ram");
    void play.answer(true);
    await tick(6);
    expect(view().card).toMatchObject({ ask: "shutdown", danger: true });
    expect(scene.freeze).toHaveBeenLastCalledWith(true);
    expect(scene.act).not.toHaveBeenCalled();
    void play.answer(false);
    await tick(6);
    expect(scene.act).not.toHaveBeenCalled();
    expect(view()).toMatchObject({ card: null, far: true, problems: ["ram", "containers", "disk", "sessions"] });
  });

  it.each(["frog", "bug", "duck", "robot", "board"] as const)("brings every problem back when the %s is picked over the last words", async (secret) => {
    const { play, scene, tick, view } = stage();
    void play.go("containers");
    await tick(6);
    void play.answer(true);
    await tick(2);
    expect(view()).toMatchObject({ bubble: "stopped", problems: ["ram", "disk"] });
    void play.pick(secret);
    await tick(6);
    expect(view()).toMatchObject({ bubble: null, far: true, problems: ["ram", "disk", "sessions"] });
    expect(scene.far).toHaveBeenCalledTimes(2);
  });

  it("still answers after starting again in the middle of anything", async () => {
    for (const before of ["frog", "bug", "duck", "disk", "ram"] as const)
      for (let wait = 0; wait < 8; wait++) {
        const { play, tick, view } = stage();
        void play.pick(before);
        await tick(wait);
        void play.answer(true);
        play.start();
        await tick(8);
        expect(view()).toMatchObject({ card: null, feed: false, problems: ["ram", "containers", "disk", "sessions"] });
        void play.go("containers");
        await tick(6);
        expect(view().card?.ask).toBe("stop");
      }
  });

  it("says that the containers went down with WSL only when they were still up", async () => {
    for (const [first, bubble] of [[false, "both"], [true, "off"]] as const) {
      const { play, tick, view } = stage(), solve = async (p: "containers" | "ram") => {
        void play.go(p);
        await tick(6);
        void play.answer(true);
        await tick(p === "ram" ? 1 : 12);
      };
      if (first) await solve("containers");
      await solve("ram");
      expect(view().bubble).toBe(bubble);
    }
  });

  it("goes to a problem picked during a secret as soon as it ends", async () => {
    const { play, tick, view } = stage();
    void play.pick("frog");
    void play.go("sessions");
    await tick(8);
    expect(view().card?.ask).toBe("close");
  });

  it("does not take the clicks of the first card as a yes to the second", async () => {
    const { play, scene, tick, view, pass } = stage();
    void play.go("sessions");
    await tick(6);
    void play.answer(true);
    await tick(4);
    expect(view().card?.ask).toBe("note");
    for (let i = 0; i < 20; i++) {
      pass(200);
      void play.answer(true);
    }
    expect(scene.act).toHaveBeenCalledTimes(1);
    pass(700);
    void play.answer(true);
    expect(scene.act).toHaveBeenLastCalledWith("note");
  });

  it("eats a box for each click, also for those made while it chews", async () => {
    const { play, scene, tick } = stage();
    void play.go("disk");
    await tick(6);
    void play.answer(true);
    for (let i = 0; i < 3; i++) play.feed();
    await tick(3);
    expect(scene.eat).toHaveBeenCalledTimes(3);
  });

  it("has something to say to who refuses everything, once", async () => {
    const { play, scene, tick, view } = stage(), said: (string | null)[] = [];
    for (let round = 0; round < 2; round++)
      for (const p of ["ram", "containers", "disk", "sessions"] as const) {
        void play.go(p);
        await tick(6);
        void play.answer(false);
        if (p === "sessions") await tick(4);
        if (p === "sessions") void play.answer(false);
        await tick(2);
        said.push(view().bubble);
        await tick(4);
      }
    expect(said.slice(0, 4)).toEqual([null, null, null, "never"]);
    expect(scene.act).not.toHaveBeenCalled();
  });

  it("asks before leaving, and leaves only after a yes", async () => {
    const { play, scene, leave, tick, view } = stage();
    const all = async (yes: boolean) => {
      for (const p of ["ram", "disk", "sessions"] as const) {
        void play.go(p);
        await tick(6);
        void play.answer(true);
        await tick(14);
        if (p === "sessions") void play.answer(false);
        await tick(6);
      }
      await tick(6);
      expect(view().card).toMatchObject({ ask: "leave", danger: false, found: "offer" });
      expect(view().end).toBe(false);
      expect(leave).not.toHaveBeenCalled();
      scene.act.mockClear();
      void play.answer(yes);
      await tick(3);
      expect(scene.act).not.toHaveBeenCalled();
    };
    await all(false);
    expect(leave).not.toHaveBeenCalled();
    expect(view()).toMatchObject({ card: null, end: true, idle: true, bubble: "staying" });
    play.start();
    await all(true);
    expect(leave).toHaveBeenCalledTimes(1);
  });

  it("ends also for who said yes to some and no to the rest, once, and leaves the rest open", async () => {
    const { play, scene, tick, view } = stage();
    const round = async (p: "ram" | "disk" | "sessions", yes: boolean) => {
      void play.go(p);
      await tick(6);
      void play.answer(yes);
      await tick(4);
      if (p === "sessions") void play.answer(false);
      await tick(8);
    };
    await round("disk", false);
    await round("ram", true);
    expect(view()).toMatchObject({ card: null, problems: ["disk", "sessions"] });
    await round("sessions", false);
    expect(view().card).toMatchObject({ ask: "leave", found: "offer" });
    void play.go("disk"); // nothing else while it asks
    void play.answer(false);
    await tick(3);
    expect(view()).toMatchObject({ card: null, end: false, idle: true, bubble: "staying", problems: ["disk", "sessions"] });
    await round("disk", false);
    expect(view()).toMatchObject({ card: null, problems: ["disk", "sessions"] });
    scene.act.mockClear();
    void play.go("sessions");
    await tick(6);
    void play.answer(true);
    await tick(4);
    void play.answer(false);
    await tick(8);
    expect(view()).toMatchObject({ card: null, problems: ["disk"] });
    void play.go("disk");
    await tick(6);
    void play.answer(true);
    await tick(20);
    expect(view()).toMatchObject({ card: null, end: true, idle: true, bubble: "end" }); // the last request is not made twice
  });

  it("has the same end when a secret came over the last words", async () => {
    const { play, tick, view } = stage();
    for (const p of ["disk", "sessions", "ram"] as const) {
      void play.go(p);
      await tick(6);
      void play.answer(p === "ram");
      await tick(p === "ram" ? 2 : 4);
      if (p === "sessions") void play.answer(false);
      if (p === "ram") void play.pick("duck");
      await tick(12);
    }
    expect(view().card).toMatchObject({ ask: "leave", found: "offer" });
  });

  it("lets the robot speak for itself", async () => {
    const { play, scene, tick, view } = stage();
    void play.pick("robot");
    await tick(1);
    expect(view()).toMatchObject({ bubble: "robot", by: "robot" });
    expect(scene.talk).toHaveBeenLastCalledWith(false);
    await tick(6);
    void play.pick("board");
    await tick(1);
    expect(view()).toMatchObject({ bubble: "board", by: "frog" });
  });

  it("says nothing after it is closed", async () => {
    const { play, tick, view } = stage();
    void play.go("ram");
    await tick(1);
    play.dispose();
    const last = view();
    await tick(8);
    expect(view()).toBe(last);
  });
});

describe("hold to run", () => {
  let frames: ((t: number) => void)[] = [];
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["performance"] });
    vi.setSystemTime(0);
    vi.advanceTimersByTime(1000);
    vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) => frames.push(f));
    vi.stubGlobal("cancelAnimationFrame", () => (frames = []));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    frames = [];
  });
  function button() {
    const e = Object.assign(new EventTarget(), { focus() {}, setPointerCapture() {}, getBoundingClientRect: () => ({ left: 0, top: 0, right: 100, bottom: 40 }) });
    const done = vi.fn(), armed = vi.fn(), progress = vi.fn();
    holdable(e as unknown as HTMLElement, { done, armed, progress });
    const send = (type: string, more = {}) => e.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { button: 0, isPrimary: true, clientX: 50, clientY: 20, detail: 1, ...more }));
    const pass = (ms: number) => {
      for (let t = 0; t < ms; t += 10) {
        vi.advanceTimersByTime(10);
        const now = frames;
        frames = [];
        now.forEach((f) => f(performance.now()));
      }
    };
    return { done, armed, progress, send, pass, tap: (ms = 80) => (send("pointerdown"), pass(ms), send("pointerup"), send("click")) };
  }

  it("runs after the whole time, and only then", () => {
    const { done, send, pass } = button();
    send("pointerdown");
    pass(HOLD * 1000 - 50);
    expect(done).not.toHaveBeenCalled();
    pass(100);
    expect(done).toHaveBeenCalledTimes(1);
    send("pointerup");
    expect(done).toHaveBeenCalledTimes(1);
  });

  it.each([80, 450, 800])("arms when let go after %i ms, and a later press confirms", (ms) => {
    const { done, armed, tap, pass } = button();
    tap(ms);
    expect(armed).toHaveBeenLastCalledWith(true);
    expect(done).not.toHaveBeenCalled();
    pass(20000); // there is no hurry
    tap();
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("does not take a double click as a yes", () => {
    const { done, tap, pass } = button();
    tap();
    pass(100);
    tap();
    expect(done).not.toHaveBeenCalled();
  });

  it.each([["pointermove", { clientX: 200 }], ["pointercancel", {}], ["blur", {}]] as const)("is cancelled by %s", (type, more) => {
    const { done, armed, progress, send, pass, tap } = button();
    send("pointerdown");
    pass(400);
    send(type, more);
    expect(progress).toHaveBeenLastCalledWith(0);
    pass(2000);
    send("pointerup");
    expect(done).not.toHaveBeenCalled();
    expect(armed).not.toHaveBeenCalledWith(true);
    tap();
    send("blur");
    expect(armed).toHaveBeenLastCalledWith(false);
  });

  it("is answered by the keyboard and by a screen reader", () => {
    const keys = button();
    keys.send("keydown", { key: " " });
    for (let i = 0; i < 20; i++) keys.send("keydown", { key: " ", repeat: true });
    keys.pass(1000);
    expect(keys.done).toHaveBeenCalledTimes(1);
    const reader = button();
    reader.send("click", { detail: 0 });
    reader.pass(1000);
    reader.send("click", { detail: 0 });
    expect(reader.done).toHaveBeenCalledTimes(1);
  });
});
