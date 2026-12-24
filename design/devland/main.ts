import { createDevland, ISLANDS, type Devland, type IslandId, type Spot, type Spots } from "../../lib/devland/scene";
const css = getComputedStyle(document.documentElement);
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const el = (tag: string, cls: string, text = "") => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
const canvas = $<HTMLCanvasElement>("canvas"), tags = $("#tags"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const NAME: Record<IslandId, string> = { dev: "Dev", tasks: "Task Land", agents: "Agent Land", swamp: "Swamp Land" };
const ROLE: Record<IslandId, string> = { dev: "o que está rodando", tasks: "suas tarefas", agents: "robôs que programam", swamp: "conversa com a IA" };
const ABOUT: Record<IslandId, string> = {
  dev: "O painel que mostra o seu computador por dentro: memória, programas rodando, contêineres do Docker, emuladores e projetos.",
  tasks: "Um quadro de tarefas no desktop. Você arrasta os cartões, e a IA também pode escrever neles.",
  agents: "Mostra os agentes de IA que programam para você: quanto do limite de uso já foi e as conversas para retomar.",
  swamp: "O Wooglet, um sapo que conversa com você. Por trás dele está uma sessão do Claude Code.",
};
let anchored: { e: HTMLElement; spot: Spot }[] = [], pins: { e: HTMLElement; spot: Spot }[] = [], where: Spots | null = null;
const place = () => { if (!where) return; const w = canvas.clientWidth, h = canvas.clientHeight;
  for (const { e, spot } of [...anchored, ...pins]) { const { x, y } = where[spot], ew = e.offsetWidth, eh = e.offsetHeight, left = Math.min(w - ew - 8, Math.max(8, x - ew / 2)), top = Math.min(h - eh - 8, Math.max(8, spot === "card" ? y + 10 : y - eh - 14)); // the card is named from below
    e.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`; e.style.setProperty("--tail", `${Math.min(ew - 14, Math.max(14, x - left))}px`); } };
const clear = () => { anchored.forEach(({ e }) => e.remove()); anchored = []; };
const float = (e: HTMLElement, spot: Spot) => { tags.append(e); anchored.push({ e, spot }); place(); };
const tag = (spot: Spot, text: string, cls = "") => { clear(); float(el("span", "tag " + cls, text), spot); };
async function say(text: string, who = "") { clear(); const b = el("div", "bubble " + who), p = el("p", ""), t = el("span", "typed"); p.append(el("span", "ghost", text), t); b.append(p); float(b, "frog");
  if (still) { t.textContent = text; return; } if (!who) s.talk(true); for (let i = 1; i <= text.length && b.isConnected; i++) { t.textContent = text.slice(0, i); await new Promise((r) => setTimeout(r, 22)); } s.talk(false); }
const pinsFor = (only: IslandId | null) => pins.forEach(({ e, spot }) => (e.hidden = !!only)); 

let s: Devland, step = 0, run = 0, noted = true, free = false;
type Act = [label: string, run: () => void];
function panel(title: string, text: string, acts: Act[], n = step) {
  $("#title").textContent = title; $("#text").textContent = text; $("#num").textContent = n >= 1 && n <= 5 ? `Passo ${n} de 5` : n === 0 ? "Antes de começar" : "Fim";
  [...$("#dots").children].forEach((d, i) => (d.className = i + 1 < n ? "done" : i + 1 === n ? "on" : ""));
  $("#acts").replaceChildren(...acts.map(([label, go], i) => { const b = el("button", i ? "" : "main", label) as HTMLButtonElement; b.onclick = go; return b; }));
  ($("#back") as HTMLButtonElement).hidden = n < 1;
}
/** What the visitor reads while something moves: the same panel, without a button. */
const watch = (title: string, text: string) => panel(title, text, []);
const STEPS = [
  () => { s.jump({ card: "none", api: true, awake: false }); s.focus(null); pinsFor(null); free = false;
    panel("Quatro ilhas, um app só", "O frog-devland é um app que coloca quatro painéis na área de trabalho do Windows. Aqui, cada painel virou uma ilha. Vamos quebrar uma coisa e ver como eles ajudam a consertar.", [["Começar", () => go(1)]]); },
  () => { s.jump({ card: "none", api: false, awake: false }); s.focus("dev"); pinsFor("dev"); tag("api", "o que é isso?", "warn");
    panel("Seu projeto parou", "Você abre o site em que está trabalhando e ele não carrega. A ilha Dev mostra o que está rodando no computador, e tem algo soltando fumaça ali. O que será?", [["Pedir ajuda ao sapo", () => go(2)]]); },
  () => { s.jump({ card: "none", api: false, awake: false }); s.focus("swamp"); pinsFor("swamp"); say("Oi! Precisa de ajuda?");
    panel("Você pergunta ao Wooglet", "O Wooglet é um sapo que conversa com você. Quem pensa por trás dele é uma IA, o Claude Code.", [["Perguntar o que aconteceu", look]]); },
  () => { s.jump({ card: "none", api: false, awake: false }); s.focus("swamp"); pinsFor("swamp"); s.ask(true); say("Posso criar uma tarefa sobre isso?");
    panel("Ele pede a sua permissão", "Olhar ele pode sozinho. Para escrever qualquer coisa, precisa do seu sim. Ele quer criar uma tarefa para você não esquecer de corrigir.", [["Pode anotar", () => answer(true)], ["Não", () => answer(false)]]); },
  () => { s.jump({ card: noted ? "new" : "none", api: false, awake: false }); s.focus("dev"); pinsFor("dev"); tag("api", "ainda parada", "warn");
    panel("Quem liga é você", "As ferramentas do app deixam a IA olhar o sistema, mas não ligar nem desligar nada nele. Esse botão é seu.", [["Ligar a API", power]]); },
  () => { s.jump({ card: noted ? "new" : "none", api: true, awake: false }); s.focus("agents"); pinsFor("agents");
    panel("O robô termina o conserto", "A API voltou, mas o erro continua no código. A Agent Land guarda as conversas com os robôs que programam. Este dormiu no meio do trabalho.", [["Acordar o robô", wakeUp]]); },
  () => { s.jump({ card: noted ? "done" : "none", api: true, awake: true }); s.focus(null); pinsFor(null); clear(); free = true;
    panel("Pronto, tudo resolvido", `A Dev mostrou o problema, o Wooglet explicou, ${noted ? "a Task Land guardou a tarefa" : "você decidiu não anotar"} e o robô corrigiu. Clique numa ilha para saber mais.`, [["Ver de novo", () => go(0)]]); },
];
const go = (n: number) => { step = n; run++; clear(); s.ask(false); STEPS[n](); };
/** Runs a sequence that stops when the visitor goes somewhere else. */
async function act(parts: (() => Promise<unknown> | void)[]) { const mine = ++run; for (const part of parts) { await part(); if (mine !== run) return; } }
const look = () => act([
  () => { watch("Ele vai olhar", "A pergunta sai da ilha do sapo e vai até a ilha Dev."); return say("Por que meu site não abre?", "you"); }, () => s.wait(1), () => { clear(); return s.fly("swamp", "dev", "read"); },
  () => { watch("Olhando a ilha Dev", "A IA lê o que o painel mostra. Ela só olha, não mexe em nada."); return s.scan(); }, () => tag("api", "API: parada", "warn"), () => s.wait(1.6),
  () => { clear(); watch("A resposta volta", "Agora ele já sabe o que aconteceu."); return s.fly("dev", "swamp", "read"); }, () => say("Achei! A API do site está parada."),
  () => panel("Achou o problema", "A API é a parte do projeto que entrega os dados ao site. Ela roda num contêiner, que é aquela caixa cinza, e ele parou.", [["Continuar", () => go(3)]]) ]);
const answer = (yes: boolean) => { noted = yes; s.ask(false); clear(); return act(yes ? [
  () => s.react("yes"), () => { watch("Anotando", "Com o seu sim, a tarefa vai para a Task Land, o seu quadro de tarefas."); return s.fly("swamp", "tasks", "write"); }, () => s.landCard(), () => tag("card", "tarefa nova", "good"),
  () => panel("A tarefa está no quadro", "O cartão novo entrou na primeira coluna, a do que falta fazer.", [["Continuar", () => go(4)]]) ]
  : [() => s.react("no"), () => say("Tudo bem, não anoto nada."), () => panel("Nada foi escrito", "Você disse não, então ele não mexe no quadro. A decisão é sempre sua.", [["Continuar", () => go(4)]])]); };
const power = () => act([() => { clear(); watch("Ligando", "Um clique na ilha Dev, e o contêiner volta."); return s.startApi(); }, () => tag("api", "rodando", "good"), () => s.wait(0.6),
  () => panel("A API voltou", "O contêiner ficou azul de novo. O site abre de novo. Só falta corrigir o que derrubou a API.", [["Continuar", () => go(5)]])]);
const wakeUp = () => act([() => { watch("Ele volta ao trabalho", "A conversa abre no terminal, no ponto em que parou."); return s.wake(); }, () => s.wait(0.6),
  ...(noted ? [() => { watch("Avisando o quadro", "Terminou! Ele passa a tarefa para a coluna de prontas."); return s.fly("agents", "tasks", "write"); }, () => s.finishCard(), () => s.wait(1)] : []),
  () => go(6)]);
function about(id: IslandId) { if (!free) return; s.focus(id); pinsFor(id); panel(`${NAME[id]}: ${ROLE[id]}`, ABOUT[id], [["Ver todas as ilhas", () => go(6)], ["Ver a história de novo", () => go(0)]]); }

try {
  s = createDevland(canvas, { palette: (t) => css.getPropertyValue("--frog-" + t).trim(), still, onPick: about, onFrame: (p) => { where = p; place(); } });
  
  for (let i = 0; i < 5; i++) $("#dots").append(el("li", ""));
  pins = ISLANDS.map((id) => { const e = el("button", "pin") as HTMLButtonElement; e.append(el("b", "", NAME[id]), el("span", "", ROLE[id])); e.onclick = () => about(id); tags.append(e); return { e, spot: id }; });
  if (new URLSearchParams(location.search).has("debug")) Object.assign(window, { s });
  s.play(true); go(0); document.body.dataset.ready = "";
} catch (e) { $("#text").textContent = String(e); throw e; }
canvas.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") s.turn(-0.3); if (e.key === "ArrowRight") s.turn(0.3); });
$("#back").onclick = () => go(Math.max(0, step - 1));
