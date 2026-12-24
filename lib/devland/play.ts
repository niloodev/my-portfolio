// Runs devland.3d: takes what the visitor does, asks story.ts what it means, moves the scene and says what the page has
// to show. It has no words of its own and does not touch the DOM, so the site and the prototype share it.
import type { Devland, Pick, Spot } from "./scene";
import { type Ask, DANGER, HOME, initial, open, type Problem, reduce, type State } from "./story";

export type Words = {
  hello: string;
  /** What the frog sees at each problem, before it asks. */
  found: Record<Problem, string>;
  done: Record<Ask, string>;
  refused: Record<Ask, string>;
  /** Said instead, when the containers went down along with WSL. */
  together: string;
  /** What each open session is doing, in the order of the windows. */
  sessions: [string, string, string, string];
  board: string;
  pet: string[];
  bug: string;
  duck: string;
  end: string;
};
/** What is on the page over the scene. */
export type View = {
  /** The problems that can be picked now. */
  problems: Problem[];
  bubble: string | null;
  /** The approval card, with what the frog found on top of it. */
  card: { ask: Ask; danger: boolean; found: string } | null;
  marks: { spot: Spot; text: string }[];
  /** The visitor may feed the frog the next box. */
  feed: boolean;
  /** All the islands are in view. */
  far: boolean;
  /** The frog, the mosquito and the duck answer. */
  idle: boolean;
  end: boolean;
};

export const HOLD = 0.9;
const EMPTY: View = { problems: [], bubble: null, card: null, marks: [], feed: false, far: false, idle: false, end: false };

export function createPlay(scene: Devland, words: Words, show: (v: View) => void) {
  let state: State = initial, view = EMPTY, run = 0, playing = false, pets = 0, bite: (() => void) | null = null;
  const put = (part: Partial<View>) => show((view = { ...view, ...part }));
  const reading = (text: string) => 1.1 + text.length * 0.045;
  const say = (text: string) => {
    const mine = ++run;
    put({ bubble: text });
    scene.talk(true);
    void scene.wait(Math.min(1.8, text.length * 0.035)).then(() => mine === run && scene.talk(false));
  };

  const ask = (found: string) => {
    const a = state.ask!;
    run++;
    scene.talk(false);
    scene.freeze(true);
    put({ bubble: null, card: { ask: a, danger: DANGER.includes(a), found } });
  };
  /** Back to the visitor, or to the next question about the same problem. */
  const onward = async (text: string, from: Problem | null) => {
    if (state.phase === "asking") return ask(text);
    if (state.phase === "end") {
      say(text);
      await scene.wait(reading(text));
      put({ bubble: null, marks: [] });
      await scene.go("home");
      put({ far: true, idle: true, end: true });
      return say(words.end);
    }
    // first the others of the same island, that are still in view
    put({ problems: open(state.world).filter((p) => from && HOME[p] === HOME[from]), idle: true });
    say(text);
    const mine = run;
    await scene.wait(reading(text));
    if (mine !== run) return;
    put({ bubble: null, marks: [], problems: open(state.world), far: true });
    scene.focus(null);
  };

  async function go(p: Problem) {
    const next = reduce(state, { go: p });
    if (next === state || playing) return;
    state = next;
    run++;
    scene.talk(false);
    scene.hint(null);
    put({ ...EMPTY });
    await scene.go(p);
    if (p === "sessions") put({ marks: words.sessions.map((text, i) => ({ spot: `window${i}` as Spot, text })).filter((_, i) => i < 3 || !state.world.noted) });
    await scene.scan(p);
    say(words.found[p]);
    await scene.wait(1.5);
    state = reduce(state, "looked");
    ask(words.found[p]);
  }

  async function answer(yes: boolean) {
    const a = state.ask, at = state.at, had = state.world;
    if (!a || !at || state.phase !== "asking") return;
    state = reduce(state, yes ? "yes" : "no");
    scene.freeze(false);
    put({ card: null });
    if (!yes) {
      await scene.react("no");
      return onward(words.refused[a], at);
    }
    if (a === "close") put({ marks: view.marks.slice(3) });
    if (a === "note") put({ marks: [] });
    if (a === "clean") {
      put({ feed: true });
      do await Promise.race([new Promise<void>((done) => (bite = done)), scene.wait(1.5)]);
      while (await scene.eat());
      bite = null;
      put({ feed: false });
    } else await scene.act(a);
    if (a === "note") put({ marks: [{ spot: "card", text: words.board }] });
    await scene.react("yes");
    state = reduce(state, "done");
    await onward(a === "shutdown" && had.containers ? words.together : words.done[a], a === "note" ? null : at); // the note took the frog to the board
  }

  /** The three secrets: they only answer while nothing else is going on. */
  async function pick(what: Pick) {
    if (what === "disk" && bite) return bite();
    if (what !== "frog" && what !== "bug" && what !== "duck") return go(what);
    if (!view.idle || playing) return;
    playing = true;
    if (what === "frog") {
      say(words.pet[pets++ % words.pet.length]);
      await scene.pet();
    } else if (what === "bug") {
      await scene.snap();
      say(words.bug);
    } else {
      say(words.duck);
      await scene.react("no");
    }
    playing = false;
    const mine = run;
    await scene.wait(2.6);
    if (mine === run && !view.end) put({ bubble: null });
  }

  return {
    start() {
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
  };
}
export type Play = ReturnType<typeof createPlay>;

/**
 * "Hold to run", as in the app: the yes only counts after the whole time, and letting go cancels it. For who cannot hold
 * a button down, a short press arms it and a second one confirms.
 */
export function holdable(button: HTMLElement, { progress, armed, done }: { progress: (k: number) => void; armed: (on: boolean) => void; done: () => void }) {
  let from = 0, raf = 0, timer = 0, ready = false;
  const arm = (on: boolean) => {
    clearTimeout(timer);
    ready = on;
    armed(on);
    if (on) timer = window.setTimeout(() => arm(false), 4000);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    from = 0;
  };
  const finish = () => {
    stop();
    clearTimeout(timer);
    done();
  };
  const step = (now: number) => {
    const k = Math.min(1, (now - from) / (HOLD * 1000));
    progress(k);
    if (k === 1) finish();
    else raf = requestAnimationFrame(step);
  };
  const press = () => {
    if (from) return;
    from = performance.now();
    raf = requestAnimationFrame(step);
  };
  const release = (e: Event) => {
    if (!from) return;
    const short = performance.now() - from < 260;
    stop();
    progress(0);
    if (!short || e.type === "pointercancel") return;
    if (ready) finish();
    else arm(true);
  };
  const down = (e: PointerEvent) => {
    if (e.button) return;
    button.setPointerCapture(e.pointerId);
    press();
  };
  const key = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (e.type === "keyup") release(e);
    else if (!e.repeat) press();
  };
  // a screen reader sends a click with nothing pressed before it
  const click = (e: MouseEvent) => {
    if (e.detail === 0 && !from) {
      if (ready) finish();
      else arm(true);
    }
  };
  const menu = (e: Event) => e.preventDefault(); // a long touch must not open one
  const on = { pointerdown: down, pointerup: release, pointercancel: release, keydown: key, keyup: key, blur: release, click, contextmenu: menu };
  for (const [name, f] of Object.entries(on)) button.addEventListener(name, f as EventListener);
  return () => {
    stop();
    clearTimeout(timer);
    for (const [name, f] of Object.entries(on)) button.removeEventListener(name, f as EventListener);
  };
}
