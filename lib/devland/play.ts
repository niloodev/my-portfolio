// Runs devland.3d: takes what the visitor does, asks story.ts what it means, moves the scene and says what the page has
// to show. It has no words of its own and does not touch the DOM, so the site and the prototype share it.
import type { Devland, Pick, Spot } from "./scene";
import { type Ask, ASKS, DANGER, HOME, initial, open, type Problem, PROBLEMS, reduce, type Request, type State } from "./story";

export type Words = {
  hello: string;
  /** What the frog sees at each problem, before it asks. */
  found: Record<Problem, string>;
  done: Record<Ask, string>;
  refused: Record<Request, string>;
  /** Said instead, when the containers went down along with WSL. */
  together: string;
  /** What each open session is doing, in the order of the windows. */
  sessions: [string, string, string, string];
  /** On the card of the note. */
  card: string;
  /** What the secrets answer. The robot speaks for itself. */
  pet: readonly string[];
  bug: string;
  duck: string;
  robot: string;
  board: string;
  /** Said once, when everything was refused. */
  never: string;
  /** Said once, when part was done and the rest was refused. */
  rest: string;
  end: string;
  /** Said with the last request. */
  offer: string;
};
/** What is on the page over the scene. */
export type View = {
  /** The problems that can be picked now. */
  problems: Problem[];
  bubble: string | null;
  by: "frog" | "robot";
  /** The approval card, with what the frog found on top of it. */
  card: { ask: Request; danger: boolean; found: string } | null;
  marks: { spot: Spot; text: string }[];
  /** The visitor may feed the frog the next box. */
  feed: boolean;
  /** All the islands are in view. */
  far: boolean;
  /** The secrets answer. */
  idle: boolean;
  end: boolean;
};

export const HOLD = 0.9;
/** A yes only counts this long after the card opens, and after the last press: who is still clicking has not read it. */
const CALM = 600;
export const EMPTY: View = { problems: [], bubble: null, by: "frog", card: null, marks: [], feed: false, far: false, idle: false, end: false };

const isProblem = (what: Pick): what is Problem => (PROBLEMS as readonly string[]).includes(what);

/** `leave` is called after a yes to the last request: the page takes it from there. */
export function createPlay(scene: Devland, words: Words, show: (v: View) => void, leave: () => void) {
  let state: State = initial, view = EMPTY, pets = 0, bite: (() => void) | null = null, bites = 0, calm = 0;
  const refused = new Set<Request>();
  /** What is only said once: that nothing changed, and the last request. */
  let told = false, offered = false;
  /** `era` goes up when everything starts again, `run` with each thing that is said. */
  let era = 0, run = 0, playing = false, later: Problem | null = null;
  const put = (part: Partial<View>) => show((view = { ...view, ...part }));
  const reading = (text: string) => 1.1 + text.length * 0.045;
  /** Waits for the scene. What was waiting when the story started again, or was closed, never goes on. */
  const after = <T>(what: Promise<T>) =>
    new Promise<T>((next) => {
      const mine = era;
      void what.then((v) => mine === era && next(v));
    });
  const say = (text: string, by: View["by"] = "frog") => {
    const mine = ++run;
    put({ bubble: text, by });
    scene.talk(by === "frog");
    void after(scene.wait(Math.min(1.8, text.length * 0.035))).then(() => mine === run && scene.talk(false));
  };

  /** The world stops and the hand goes up; the card comes right after, so that both are seen. */
  const ask = async (found: string) => {
    const a = state.ask!, danger = DANGER.includes(a);
    run++;
    scene.talk(false);
    scene.freeze(true);
    await after(scene.wait(0.25));
    calm = performance.now();
    put({ bubble: null, card: { ask: a, danger, found } });
  };
  /** Every problem at hand again, seen from far. */
  const settle = () => {
    const away = !view.far;
    put({ bubble: null, marks: [], problems: open(state.world), idle: true, far: true });
    if (away) scene.focus(null);
  };
  /** The last words and, the first time, the last request. */
  const close = async (text: string) => {
    say(text);
    if (offered) return put({ idle: true, end: true });
    await after(scene.wait(reading(text)));
    offered = true;
    state = reduce(state, "offer");
    return ask(words.offer);
  };
  /** From far again. Who has already decided about everything hears how it ends, even with problems left. */
  const rest = async () => {
    settle();
    const left = open(state.world);
    if (state.world === initial.world) {
      if (told || !Object.values(ASKS).flat().every((a) => refused.has(a))) return;
      told = true;
      say(words.never);
      return void scene.react("no");
    }
    if (offered || !left.every((p) => refused.has(ASKS[p][0]))) return;
    state = reduce(state, "enough");
    put({ problems: [], idle: false });
    await after(scene.go("home"));
    return close(words.rest);
  };
  /** Back to the visitor, or to the next question about the same problem. */
  const onward = async (text: string, from: Problem | null) => {
    if (state.phase === "asking") {
      say(text);
      await after(scene.wait(1));
      return ask(text);
    }
    if (state.phase === "end") {
      say(text);
      await after(scene.wait(reading(text)));
      put({ bubble: null, marks: [] });
      await after(scene.go("home"));
      put({ far: true });
      await after(scene.cheer());
      return close(words.end);
    }
    // first the others of the same island, that are still in view
    const here = open(state.world).filter((p) => from && HOME[p] === HOME[from]);
    put({ problems: here, idle: true });
    say(text);
    const mine = run;
    await after(scene.wait(reading(text) * (here.length ? 1 : 0.7)));
    if (mine === run) return rest();
  };

  async function go(p: Problem) {
    if (playing) return void (later = p); // as soon as the frog is done with what it is doing
    const next = reduce(state, { go: p });
    if (next === state) return;
    state = next;
    run++;
    scene.talk(false);
    scene.hint(null);
    put({ ...EMPTY });
    await after(scene.go(p));
    if (p === "sessions") put({ marks: words.sessions.map((text, i) => ({ spot: `window${i}` as Spot, text })).filter((_, i) => i === 3 || state.world.idle) });
    await after(scene.scan(p));
    state = reduce(state, "looked");
    await ask(words.found[p]);
  }

  async function answer(yes: boolean) {
    const a = state.ask, at = state.at, had = state.world;
    if (!a || state.phase !== "asking" || !view.card) return;
    const now = performance.now(), early = now - calm < CALM;
    if (yes && early) return void (calm = now);
    state = reduce(state, yes ? "yes" : "no");
    scene.freeze(false);
    put({ card: null });
    if (a === "leave") {
      await after(scene.react(yes ? "yes" : "no"));
      if (yes) return leave();
      const left = open(state.world);
      put({ problems: left, idle: true, end: !left.length });
      return say(words.refused.leave);
    }
    if (!yes) {
      refused.add(a);
      await after(scene.react(DANGER.includes(a) ? "phew" : "no"));
      return onward(words.refused[a], at);
    }
    if (a === "close") put({ marks: view.marks.slice(3) });
    if (a === "note") put({ marks: [] });
    if (a === "clean") {
      put({ feed: true });
      bites = 0;
      let pause = 1.5; // time to see that the boxes can be given
      const chew = () => {
        bites++;
        pause = 1.5; // who is giving them sets the pace
      };
      do {
        bite = chew; // what is given while it chews waits in line
        if (!bites) await after(Promise.race([new Promise<void>((done) => (bite = () => (chew(), done()))), scene.wait(pause)]));
        if (!bites) pause = 0.2;
        bites = Math.max(0, bites - 1);
        bite = chew;
      } while (await after(scene.eat()));
      bite = null;
      put({ feed: false });
    } else await after(scene.act(a));
    if (a === "note") put({ marks: [{ spot: "card", text: words.card }] });
    if (a !== "clean" && a !== "shutdown") await after(scene.react("yes")); // the burp and the relief are enough
    state = reduce(state, "done");
    await onward(a === "shutdown" && had.containers ? words.together : words.done[a], a === "note" ? null : at); // the note took the frog to the board
  }

  /** The secrets: they only answer while nothing else is going on. */
  async function pick(what: Pick) {
    if (what === "disk" && bite) return bite();
    if (isProblem(what)) return go(what);
    if (!view.idle || playing) return;
    playing = true;
    if (what === "frog") {
      run++;
      put({ bubble: null }); // it would cover the hearts
      const petting = scene.pet();
      await after(scene.wait(0.7));
      say(words.pet[pets++ % words.pet.length]);
      await after(petting);
    } else if (what === "bug") {
      await after(scene.snap());
      say(words.bug);
    } else {
      run++;
      put({ bubble: null });
      await after(scene.look(what));
      say(words[what], what === "robot" ? "robot" : "frog");
      await after(what === "duck" ? scene.react("no") : scene.wait(0.6));
    }
    playing = false;
    if (later) {
      const p = later;
      later = null;
      return go(p);
    }
    const mine = run;
    await after(scene.wait(2.6));
    if (mine === run && !view.end) return rest();
  }

  const stop = () => {
    era++;
    run++;
    playing = false;
    bite = later = null;
    refused.clear();
    told = offered = false;
  };
  return {
    start() {
      stop();
      state = initial;
      scene.set(state.world);
      scene.focus(null);
      put({ ...EMPTY, problems: open(state.world), far: true, idle: true });
      say(words.hello);
    },
    go,
    answer,
    pick,
    feed: () => bite?.(),
    /** Nothing else is said or shown. The scene is let go by who created it. */
    dispose: stop,
  };
}
export type Play = ReturnType<typeof createPlay>;

/** A second press only confirms after this long, so a double click is not a yes. */
const APART = 500;
/**
 * "Hold to run", as in the app: the yes only counts after the whole time. For who cannot hold a button down, letting go
 * arms it and another press confirms. Going out of the button, by pointer or by focus, cancels it all.
 */
export function holdable(button: HTMLElement, { progress, armed, done }: { progress: (k: number) => void; armed: (on: boolean) => void; done: () => void }) {
  let from = 0, last = 0, held = 0, raf = 0, ready = 0;
  const arm = (on: boolean) => {
    if (on === !!ready) return;
    ready = on ? performance.now() : 0;
    armed(on);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    from = 0;
  };
  const cancel = () => {
    if (from) {
      stop();
      progress(0);
    }
    arm(false);
  };
  const finish = () => {
    stop();
    ready = 0;
    done();
  };
  const step = (now: number) => {
    held += Math.min(250, Math.max(0, now - last)); // a page that was hidden does not count as holding
    last = now;
    const k = Math.min(1, held / (HOLD * 1000));
    progress(k);
    if (k === 1) finish();
    else raf = requestAnimationFrame(step);
  };
  const press = () => {
    if (from) return;
    from = last = performance.now();
    held = 0;
    raf = requestAnimationFrame(step);
  };
  const confirm = (at: number) => {
    if (!ready) arm(true);
    else if (at - ready > APART) finish();
  };
  const release = () => {
    if (!from) return;
    const at = from;
    stop();
    progress(0);
    confirm(at);
  };
  const down = (e: PointerEvent) => {
    if (e.button || !e.isPrimary) return;
    button.focus({ preventScroll: true }); // not every browser does it, and the blur is what cancels
    button.setPointerCapture(e.pointerId);
    press();
  };
  const move = (e: PointerEvent) => {
    if (!from || !e.isPrimary) return;
    const box = button.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) cancel();
  };
  const up = (e: PointerEvent) => e.isPrimary && release();
  const key = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (e.type === "keyup") release();
    else if (!e.repeat) press();
  };
  // a screen reader sends a click with nothing pressed before it
  const click = (e: MouseEvent) => e.detail === 0 && !from && confirm(performance.now());
  const menu = (e: Event) => e.preventDefault(); // a long touch must not open one
  const on = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: cancel, keydown: key, keyup: key, blur: cancel, click, contextmenu: menu };
  for (const [name, f] of Object.entries(on)) button.addEventListener(name, f as EventListener);
  return () => {
    stop();
    for (const [name, f] of Object.entries(on)) button.removeEventListener(name, f as EventListener);
  };
}
