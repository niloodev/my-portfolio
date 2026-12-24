// The prototype of devland.3d. The words are a draft in Portuguese: the ones of the site come from the career-kb.
import { createPlay, holdable, type Play, type View, type Words } from "../../lib/devland/play";
import { createDevland, ISLANDS, type IslandId, type Pick, type Spot, type Spots } from "../../lib/devland/scene";
import { type Ask, HOME, type Problem, PROBLEMS } from "../../lib/devland/story";

const WORDS: Words = {
  hello: "Oi! Seu PC está sufocando. Escolha um problema e eu vou até lá.",
  found: {
    ram: "O WSL está com quase toda a memória.",
    containers: "Três contêineres ligados, e ninguém usando.",
    disk: "Seis caixas de cache. O que fizer falta é baixado de novo.",
    sessions: "Três sessões paradas, uma esperando você e uma trabalhando.",
  },
  done: {
    shutdown: "WSL desligado, memória de volta. Até servidor merece um cochilo.",
    stop: "Os três pararam. Estavam ligados só de companhia.",
    clean: "Disco livre. Tinha gosto de download antigo.",
    close: "Três a menos. Dá para retomar quando quiser.",
    note: "Anotado na Task Land. Agora você não tem desculpa.",
  },
  refused: {
    shutdown: "Tudo bem, o WSL fica ligado.", stop: "Tudo bem, eles ficam ligados.", clean: "Tudo bem, não apago nada.",
    close: "Tudo bem, elas ficam abertas.", note: "Tudo bem, não anoto nada.",
  },
  together: "WSL desligado, e os contêineres foram junto. Até servidor merece um cochilo.",
  sessions: ["parada", "parada", "parada", "esperando você"],
  board: "tarefa nova",
  pet: ["Assim eu derreto.", "Mais um pouco. É pelo bem do projeto.", "Verde é a minha cor, mas isso me deixa rosa."],
  bug: "Um mosquito a menos. No seu código deve ter mais.",
  duck: "Pato? Isso aí é um impostor de bico.",
  end: "Folha limpa! E reparou? Nada mudou sem o seu sim.",
};
const CHIPS: Record<Problem, string> = { ram: "RAM no talo", containers: "3 contêineres à toa", disk: "Disco cheio", sessions: "5 terminais abertos" };
const NAMES: Record<IslandId, string> = { dev: "Dev", tasks: "Task Land", agents: "Agent Land", swamp: "Swamp Land" };
const RUN = "Rodar este comando?";
const CARDS: Record<Ask, { title: string; effect: string; command: string; yes: string; no: string }> = {
  shutdown: { title: RUN, effect: "Desliga o WSL: tudo o que roda nele para.", command: "wsl --shutdown", yes: "Segure para rodar", no: "Não rodar" },
  stop: { title: RUN, effect: "Para os três contêineres. Dá para ligar de novo.", command: "docker stop api banco fila", yes: "Rodar", no: "Não rodar" },
  clean: { title: RUN, effect: "Apaga arquivos sem passar pela lixeira.", command: 'rm -rf "$LOCALAPPDATA/npm-cache"/*', yes: "Segure para rodar", no: "Não rodar" },
  close: { title: RUN, effect: "Encerra as três paradas. Elas ficam na lista para retomar.", command: "taskkill /PID 4120 /PID 5288 /PID 6031", yes: "Rodar", no: "Não rodar" },
  note: { title: "Usar esta ferramenta?", effect: "Cria uma tarefa com o que falta na sessão que espera você.", command: "frog-devland › tasks_create_task", yes: "Permitir", no: "Não permitir" },
};
const ARMED = "Aperte de novo para confirmar";

const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = "") => Object.assign(document.createElement(tag), { className: cls, textContent: text });
const canvas = $<HTMLCanvasElement>("canvas"), tags = $("#tags"), css = getComputedStyle(document.documentElement);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let play: Play | null = null, where: Spots | null = null, last: Problem | null = null, drop = () => {};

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
card.setAttribute("role", "group");
tags.append(...names.map((n) => n.e), ...chips.map((c) => c.sign), ...secrets.map((s) => s.e), feed, card, again);
const list = $("#list");
list.append(...chips.map((c) => c.e));
$("#say").append(bubble);
let marks: { e: HTMLElement; spot: Spot }[] = [];

/** Everything that is pinned to the scene, moved apart when two would overlap. */
function place() {
  if (!where) return;
  const w = canvas.clientWidth, h = canvas.clientHeight, narrow = w < 640, put: { x: number; y: number; w: number; h: number }[] = [];
  const pin = (e: HTMLElement, x: number, y: number) => (e.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`);
  const label = (e: HTMLElement, spot: Spot, gap = 12) => {
    if (e.hidden) return;
    const ew = e.offsetWidth, eh = e.offsetHeight, hit = (o: (typeof put)[number]) => x < o.x + o.w + 6 && x + ew + 6 > o.x && y < o.y + o.h + 6 && y + eh + 6 > o.y;
    let x = Math.min(w - ew - 8, Math.max(8, where![spot].x - ew / 2));
    let y = Math.min(h - eh - 8, Math.max(8, where![spot].y - eh - gap));
    for (const o of [...put].sort((a, b) => b.y - a.y)) if (hit(o)) y = Math.max(8, o.y - eh - 6);
    // no room left above: to the side
    for (const o of put) if (hit(o)) x = o.x + o.w / 2 > x + ew / 2 ? Math.max(8, o.x - ew - 6) : Math.min(w - ew - 8, o.x + o.w + 6);
    put.push({ x, y, w: ew, h: eh });
    pin(e, x, y);
    e.style.setProperty("--tail", `${Math.min(ew - 14, Math.max(14, where![spot].x - x))}px`);
  };
  if (!bubble.hidden) label(bubble, "frog", 14);
  [...chips].sort((a, b) => where![b.spot].y - where![a.spot].y).forEach(({ e, spot, sign }) => {
    sign.hidden = !narrow || e.hidden;
    if (narrow) {
      e.style.transform = ""; // in the list under the scene
      label(sign, spot, 2);
    } else label(e, spot);
  });
  label(feed, "disk");
  marks.forEach(({ e, spot }) => label(e, spot, spot === "card" ? -30 : 6));
  for (const { e, spot } of names) if (!e.hidden) pin(e, where[spot].x - e.offsetWidth / 2, where[spot].y - (spot === "tasks" ? e.offsetHeight : -14));
  for (const { e, spot } of secrets) if (!e.hidden) pin(e, where[spot].x - e.offsetWidth / 2, where[spot].y - (spot === "frog" ? 0 : e.offsetHeight / 2));
  if (!card.hidden) {
    const cw = card.offsetWidth, ch = card.offsetHeight;
    pin(card, narrow ? 8 : Math.min(w - cw - 16, where.side.x), narrow ? h - ch - 8 : Math.min(h - ch - 16, Math.max(16, where.side.y - ch * 0.4)));
  }
}

function fill(v: NonNullable<View["card"]>) {
  const c = CARDS[v.ask], no = button("no", c.no, () => play?.answer(false)), yes = el("button", "yes");
  yes.type = "button";
  const fillBar = el("i"), text = el("span", "", c.yes);
  yes.append(fillBar, text);
  if (v.danger)
    drop = holdable(yes, {
      progress: (k) => {
        fillBar.style.transform = `scaleX(${k})`;
        scene.preview(v.ask, k);
      },
      armed: (on) => (text.textContent = on ? ARMED : c.yes),
      done: () => play?.answer(true),
    });
  else {
    yes.onclick = () => play?.answer(true);
    yes.append(el("kbd", "", "1"));
  }
  no.append(el("kbd", "", "Esc"));
  card.className = v.danger ? "card danger" : "card";
  card.setAttribute("aria-label", c.title);
  const acts = el("div", "acts");
  acts.append(...(v.danger ? [no, yes] : [yes, no]));
  card.replaceChildren(el("p", "found", v.found), el("strong", "", c.title), el("p", "effect", c.effect), el("code", "", c.command), acts);
  (v.danger ? no : yes).focus({ preventScroll: true });
}

let shown: View["card"] = null;
function render(v: View) {
  chips.forEach(({ e, spot }) => (e.hidden = !v.problems.includes(spot)));
  names.forEach(({ e }) => (e.hidden = !v.far));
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
  // whoever was using the keyboard goes on from where they were
  if (document.activeElement === document.body) (v.feed ? feed : v.end ? again : chips.find((c) => c.spot === last && !c.e.hidden)?.e ?? chips.find((c) => !c.e.hidden)?.e)?.focus({ preventScroll: true });
  place();
}

const scene = createDevland(canvas, { palette: (t) => css.getPropertyValue("--frog-" + t).trim(), still, onPick: (what) => play?.pick(what), onFrame: (p) => { where = p; place(); } });
play = createPlay(scene, WORDS, render);
if (new URLSearchParams(location.search).has("debug")) Object.assign(window, { s: scene, play });
scene.play(true);
play.start();
document.addEventListener("visibilitychange", () => scene.play(!document.hidden));
document.addEventListener("keydown", (e) => {
  if (!shown) return;
  if (e.key === "Escape") play?.answer(false);
  if (e.key === "1" && !shown.danger) play?.answer(true);
});
canvas.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") scene.turn(-0.3); if (e.key === "ArrowRight") scene.turn(0.3); });
document.body.dataset.ready = "";
