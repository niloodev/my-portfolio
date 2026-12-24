// The prototype of devland.3d. The words are a draft in Portuguese: the ones of the site come from the career-kb.
import { createPlay, holdable, type Play, type View, type Words } from "../../lib/devland/play";
import { createDevland, ISLANDS, type IslandId, type Pick, type Spot, type Spots } from "../../lib/devland/scene";
import { type Ask, HOME, type Problem, PROBLEMS } from "../../lib/devland/story";

const WORDS: Words = {
  hello: "Oi! Eu sou o Wooglet. Escolha um problema deste PC e eu vou até lá.",
  found: {
    ram: "O WSL, o Linux dentro do Windows, está com quase toda a memória.",
    containers: "Três containers ligados há dias. Se não estiver usando, eu paro.",
    disk: "Cache do npm: pacotes já baixados. O que fizer falta é baixado de novo.",
    sessions: "Três sessões do Claude Code paradas, uma esperando você e uma trabalhando.",
  },
  done: {
    shutdown: "WSL desligado, memória de volta. Até servidor merece um cochilo.",
    stop: "Os três pararam. Estavam ligados só de companhia.",
    clean: "Espaço de volta. Tinha gosto de download antigo.",
    close: "Três encerradas. A conversa fica salva para retomar quando quiser.",
    note: "Anotado na Task Land. Agora você não tem desculpa.",
  },
  refused: {
    shutdown: "Sem pressa, o WSL fica ligado.", stop: "Certo, eles ficam ligados.", clean: "Combinado, não apago nada.",
    close: "Tudo bem, elas ficam abertas.", note: "Ok, não anoto nada.",
  },
  together: "WSL desligado, e os containers foram junto. Até servidor merece um cochilo.",
  sessions: ["parada", "parada", "parada", "esperando você"],
  board: "tarefa nova",
  pet: ["Assim eu derreto.", "Mais um pouco. É pelo bem do projeto.", "Verde é a minha cor, mas isso me deixa rosa."],
  bug: "Mosquito aqui é bug, e bug é comida. Menos um.",
  duck: "Pato? Isso aí é um impostor de bico.",
  never: "Você disse não a tudo, e nada mudou. É esse o trato.",
  end: "Bem mais leve! E reparou? Nada mudou sem o seu sim.",
};
const CHIPS: Record<Problem, string> = { ram: "RAM no talo", containers: "3 containers ligados", disk: "Disco cheio", sessions: "5 terminais abertos" };
const NAMES: Record<IslandId, string> = { dev: "Dev", tasks: "Task Land", agents: "Agent Land", swamp: "Swamp Land" };
const RUN = "Rodar este comando?";
const CARDS: Record<Ask, { title: string; effect: string; command: string; yes: string; no: string }> = {
  shutdown: { title: RUN, effect: "Desliga o WSL: tudo o que roda nele para.", command: "$ wsl --shutdown", yes: "Segure para rodar", no: "Não rodar" },
  stop: { title: RUN, effect: "Para os três containers. Dá para ligar de novo.", command: "$ docker stop api banco fila", yes: "Rodar", no: "Não rodar" },
  clean: { title: RUN, effect: "Apaga arquivos sem passar pela lixeira.", command: '$ rm -rf "${LOCALAPPDATA:?}/npm-cache"/*', yes: "Segure para rodar", no: "Não rodar" },
  close: { title: RUN, effect: "Encerra as três paradas. Elas ficam na lista para retomar.", command: "$ taskkill //F //PID 4120 //PID 5288 //PID 6032", yes: "Rodar", no: "Não rodar" },
  note: { title: "Usar esta ferramenta?", effect: "Cria uma tarefa com o que falta. A sessão continua aberta.", command: "tasks_create_task: Revisar os testes que faltam", yes: "Permitir", no: "Não permitir" },
};
const ARMED = "Aperte de novo";
const FLAGGED = "Quem marca o perigo é o app, não a IA. Este sempre pede o seu sim.";

const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = "") => Object.assign(document.createElement(tag), { className: cls, textContent: text });
const stage = $("#stage"), canvas = $<HTMLCanvasElement>("canvas"), tags = $("#tags"), css = getComputedStyle(document.documentElement);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let play: Play | null = null, where: Spots | null = null, last: Problem | null = null, used = false, drop = () => {};

const button = (cls: string, text: string, run: () => void) => Object.assign(el("button", cls, text), { type: "button", onclick: run });
const chips = PROBLEMS.map((p) => {
  const e = button("chip", CHIPS[p], () => ((last = p), play?.go(p)));
  const hint = (at: Pick | null) => () => scene.hint(at);
  Object.assign(e, { onpointerenter: hint(p), onpointerleave: hint(null), onfocus: hint(p), onblur: hint(null) });
  e.prepend(el("small", "", NAMES[HOME[p]]));
  return { e, spot: p, sign: el("span", "sign", "!") };
});
const secrets = ([["frog", "Fazer carinho no sapo"], ["bug", "Mosquito"], ["duck", "Pato de borracha"]] as const).map(([spot, label]) => {
  const e = button("secret", "", () => play?.pick(spot));
  e.setAttribute("aria-label", label);
  return { e, spot };
});
// the other two say their names in the labels of their problems
const names = ISLANDS.filter((id) => id === "tasks" || id === "swamp").map((id) => ({ e: el("span", "name", NAMES[id]), spot: id }));
const feed = button("chip feed", "Dar a próxima caixa", () => play?.feed());
const bubble = el("div", "bubble"), card = el("div", "card"), again = button("again", "Bagunçar de novo", () => play?.start());
Object.assign(card, { role: "dialog", tabIndex: -1 });
card.setAttribute("aria-labelledby", "ask");
card.setAttribute("aria-describedby", "found effect command");
tags.append(...names.map((n) => n.e), ...chips.map((c) => c.sign), ...secrets.map((s) => s.e), feed, card, again);
const list = $("#list");
list.append(...chips.map((c) => c.e));
$("#say").append(bubble);
let marks: { e: HTMLElement; spot: Spot }[] = [];

/** The sizes are only read when something changes: reading them at every frame would redo the layout. */
const sizes = new Map<HTMLElement, { w: number; h: number }>(), room = { w: 1, h: 1 };
const size = (e: HTMLElement) => sizes.get(e) ?? { w: 0, h: 0 };
function measure() {
  Object.assign(room, { w: canvas.clientWidth, h: canvas.clientHeight });
  sizes.clear();
  for (const e of [bubble, feed, card, ...chips.flatMap((c) => [c.e, c.sign]), ...names.map((n) => n.e), ...secrets.map((s) => s.e), ...marks.map((m) => m.e)]) if (!e.hidden) sizes.set(e, { w: e.offsetWidth, h: e.offsetHeight });
}
/** Everything that is pinned to the scene, moved apart when two would overlap. */
function place() {
  if (!where) return;
  const { w, h } = room, narrow = w < 640, put: { x: number; y: number; w: number; h: number }[] = [];
  const pin = (e: HTMLElement, x: number, y: number) => (e.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`);
  const label = (e: HTMLElement, spot: Spot, gap = 12) => {
    if (e.hidden) return;
    const { w: ew, h: eh } = size(e), gapX = 6;
    const inside = (x: number, y: number) => ({ x: Math.min(w - ew - 4, Math.max(4, x)), y: Math.min(h - eh - 8, Math.max(8, y)) });
    const free = (at: { x: number; y: number }) => put.every((o) => at.x >= o.x + o.w + gapX || at.x + ew + gapX <= o.x || at.y >= o.y + o.h + gapX || at.y + eh + gapX <= o.y);
    // where it belongs, or the closest place that is free around the ones already there
    const want = inside(where![spot].x - ew / 2, where![spot].y - eh - gap), xs = [want.x, ...put.flatMap((o) => [o.x - ew - gapX, o.x + o.w + gapX])], ys = [want.y, ...put.flatMap((o) => [o.y - eh - gapX, o.y + o.h + gapX])];
    const off = (at: { x: number; y: number }) => Math.abs(at.x - want.x) + (at.y > want.y ? 6 : 1) * Math.abs(at.y - want.y); // lower, it would point at something else
    const { x, y } = xs.flatMap((a) => ys.map((c) => inside(a, c))).filter(free).sort((a, c) => off(a) - off(c))[0] ?? want;
    put.push({ x, y, w: ew, h: eh });
    pin(e, x, y);
    e.style.setProperty("--tail", `${Math.min(ew - 14, Math.max(14, where![spot].x - x))}px`);
  };
  // From far it speaks over its head. Close, over it is what it talks about: the words go to where the card opens.
  bubble.dataset.at = far ? "over" : narrow ? "under" : "side";
  if (!bubble.hidden && far) label(bubble, "frog", 14);
  for (const e of [bubble, feed]) {
    if (e.hidden || far) continue;
    e.dataset.at = bubble.dataset.at;
    const { w: bw, h: bh } = size(e), x = narrow ? Math.min(w - bw - 8, Math.max(8, where.feet.x - bw / 2)) : Math.min(w - bw - 16, where.side.x + 10), y = narrow ? where.feet.y + 12 : Math.max(16, where.side.y - bh / 2);
    put.push({ x, y, w: bw, h: bh });
    pin(e, x, y);
    e.style.setProperty("--tail", `${where.feet.x - x}px`);
  }
  [...chips].sort((a, b) => where![a.spot].y - where![b.spot].y).forEach(({ e, spot, sign }) => {
    if (narrow) {
      e.style.transform = ""; // in the list under the scene
      label(sign, spot, 2);
    } else label(e, spot);
  });
  marks.forEach(({ e, spot }) => label(e, spot, spot === "card" ? -30 : 6));
  for (const { e, spot } of names) if (!e.hidden) pin(e, where[spot].x - size(e).w / 2, where[spot].y - (spot === "tasks" ? size(e).h : -14));
  for (const { e, spot } of secrets) if (!e.hidden) pin(e, where[spot].x - size(e).w / 2, where[spot].y - (spot === "frog" ? 0 : size(e).h / 2));
  if (!card.hidden) {
    const { w: cw, h: ch } = size(card);
    pin(card, narrow ? 8 : Math.min(w - cw - 16, where.side.x), narrow ? h - ch - 8 : Math.min(h - ch - 16, Math.max(16, where.side.y - ch * 0.4)));
  }
}

function fill(v: NonNullable<View["card"]>) {
  const c = CARDS[v.ask], no = button("no", c.no, () => play?.answer(false)), yes = el("button", "yes");
  yes.type = "button";
  const fillBar = el("i"), text = el("span", "", c.yes);
  text.setAttribute("aria-live", "polite");
  yes.append(fillBar, text);
  if (v.danger)
    drop = holdable(yes, {
      progress: (k) => {
        fillBar.style.transform = `scaleX(${k})`;
        scene.preview(v.ask, k);
      },
      armed: (on) => {
        text.textContent = on ? ARMED : c.yes;
        measure();
      },
      done: () => play?.answer(true),
    });
  else {
    yes.onclick = () => play?.answer(true);
    yes.append(el("kbd", "", "1"));
  }
  no.append(el("kbd", "", "Esc"));
  card.className = v.danger ? "card danger" : "card";
  const acts = el("div", "acts");
  acts.append(...(v.danger ? [no, yes] : [yes, no]));
  const part = (id: string, e: HTMLElement) => Object.assign(e, { id });
  card.replaceChildren(part("found", el("p", "found", v.found)), part("ask", el("strong", "", c.title)), part("effect", el("p", "effect", c.effect)), part("command", el("code", "", c.command)), ...(v.danger ? [el("p", "flag", FLAGGED)] : []), acts);
}

let shown: View["card"] = null, far = true;
function render(v: View) {
  far = v.far;
  chips.forEach(({ e, spot, sign }) => {
    e.hidden = !v.problems.includes(spot);
    sign.hidden = e.hidden; // the signs are only for the narrow screen, see the css
  });
  names.forEach(({ e, spot }) => (e.hidden = !v.far || (v.end && spot === "swamp"))); // the last button is there
  secrets.forEach(({ e }) => (e.hidden = !v.idle));
  feed.hidden = !v.feed;
  again.hidden = !v.end;
  bubble.hidden = !v.bubble;
  if (v.bubble && bubble.textContent !== v.bubble) bubble.textContent = v.bubble;
  card.hidden = !v.card;
  if (v.card !== shown) {
    drop();
    drop = () => {};
    shown = v.card;
    if (v.card) fill(v.card);
  }
  marks.forEach(({ e }) => e.remove());
  marks = v.marks.map(({ spot, text }) => ({ spot, e: el("span", spot === "card" ? "tag good" : "tag", text) }));
  tags.append(...marks.map((m) => m.e));
  // Whoever is using the scene goes on from where they were. The card takes the focus itself, never one of its buttons:
  // a key that was still down must not answer it.
  const on = document.activeElement as HTMLElement | null;
  if (used && (v.card ? !card.contains(on) : !on || on === document.body || on === stage || !!on.closest("[hidden]")))
    (v.card ? card : v.feed ? feed : v.end ? again : chips.find((c) => c.spot === last && !c.e.hidden)?.e ?? chips.find((c) => !c.e.hidden)?.e ?? stage).focus({ preventScroll: true });
  measure();
  place();
}

const scene = createDevland(canvas, { palette: (t) => css.getPropertyValue("--frog-" + t).trim(), still, onPick: (what) => play?.pick(what), onFrame: (p) => { where = p; place(); } });
play = createPlay(scene, WORDS, render);
if (new URLSearchParams(location.search).has("debug")) Object.assign(window, { s: scene, play });
scene.play(true);
play.start();
document.addEventListener("visibilitychange", () => scene.play(!document.hidden));
new ResizeObserver(() => (measure(), place())).observe(stage);
void document.fonts.ready.then(measure);
for (const name of ["pointerdown", "keydown"]) stage.addEventListener(name, () => (used = true), true);
stage.addEventListener("keydown", (e) => {
  if (!shown || e.repeat || (e.key !== "Escape" && (e.key !== "1" || shown.danger))) return;
  e.stopPropagation();
  play?.answer(e.key === "1");
});
canvas.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") scene.turn(-0.3); if (e.key === "ArrowRight") scene.turn(0.3); });
document.body.dataset.ready = "";
