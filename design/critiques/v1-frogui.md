# Crítica v1: fidelidade ao @niloodev/frog-ui

> Protótipo: `design/prototype/index.html` (CSS) e `design/prototype/app.js` (componentes e palco), servido em `http://127.0.0.1:4321/`.
> Régua: skill `design-review` do frog-ui (agente `design-critic`, eixos de 0 a 10, média mínima 9 e nenhum eixo abaixo de 8), com `docs/DESIGN.md`, `docs/RULES.md` e `HANDBOOK.md` do pacote e as decisões de `DESIGN.md` do portfólio.
> Data: 2026-12-15. Capturas em `/tmp/claude-1000/s/451353419862/scratchpad/frogshots/` (lista no fim).

## Nota

| Eixo | Nota | Por quê |
|---|---|---|
| Impacto | 8 | O "git log" com o nome em fósforo fica na memória; o halo turvo atrás do nome e o vazio do hero puxam para baixo |
| Hierarquia | 8 | O olho começa certo; no case, o título em 3 linhas de 72 px e a linha de metadados corrida brigam com o texto |
| Densidade e ritmo | 7 | Metadados em parágrafo com "·", vazio de ~250 px sobre o hero em 768, fatos rápidos como lista de marcadores |
| Tipografia | 7 | Tamanhos de VT323 em `clamp` fora da escala `pixel-*`, marca com entrelinha de 72 px numa barra de 52, nome cortado em 320 |
| Cor e luz | 8 | Só tokens e ciano só em link, muito bem; mas o fósforo do nome vira mancha e o vinho puro aparece como enfeite (citações, marcadores) |
| Material | 7 | Botões são teclas, mas o seletor de idioma, a barra e o trilho são feitos à mão e ficam chapados ao lado deles |
| Usabilidade | 6 | Abaixo de 960 px não há como pular de tela; sem trilha de volta no case; alvos de toque de 29 px; anel de foco da marca com 272 x 76 px |
| Movimento | 7 | Tubo, glitch e crt somados em toda troca (~1 s), `Reveal` em tudo, tempos crus; movimento reduzido está correto |
| Conteúdo | 8 | Texto crível e específico; os textos da interface fogem da voz (caixa baixa, fragmentos) |
| Consistência | 6 | `Heading` e `Text` importados e não usados; moldura, títulos, tabela, listas e fatos refeitos à mão quando o pacote tem a peça |

**Média: 7,2.** Três eixos abaixo de 8. Nielsen: 28/40 (controle e liberdade 2, consistência 2, o resto 3).

Carga cognitiva: o trilho do About mostra 9 destinos de uma vez; aceitável como índice, mas no celular ele some e sobra zero.
Duas pessoas: quem recruta e decide em três minutos trava no celular ao querer pular para "Featured work" (só rolando); quem usa com o polegar em 320 px vê "EZEQUIEL NIL" cortado e o "Sobre" encostado no "EN".

**VEREDITO: refazer antes de mostrar.**

## O que passou

| Regra | Situação |
|---|---|
| Cor só por token | Passa. Nenhum hex no CSS; o único é a definição do vinho em `app.js` (linha 12), validado por regex |
| Classe interna `.frog-*` | Passa. Zero regras com `.frog-` no CSS e nenhuma em `app.js` |
| Silkscreen | Passa. Só em "PT/EN" e no cabeçalho da tabela, uma palavra, caixa alta, `tracking-caps` |
| Anel de foco | Passa nos elementos próprios (`focus-ring` com `outline-offset`); falha só no tamanho do anel da marca (I1) |
| Só escuro, sem sapo, links em ciano | Passa |
| Movimento reduzido | Passa: sem tubo, sem glitch, troca seca |

O detector do Impeccable achou duas coisas: "AI color palette" nos links ciano (decisão aprovada do portfólio, não se corrige) e **1,7:1** em `span.next__sha` (D1).

## Achados

### Bloqueia

**B1. 320 px: o nome sai da tela e a navegação encosta no idioma.**
Onde: `pt-320.png`, `pt/320x640.png`; `.h1__name` (index.html:86) e `.bar` (index.html:31, 136, 146).
Reproduzir: `?p=/pt` em 320 x 640. Medido: o nome tem 332 px numa tela de 320 (`flex: none` e mínimo de `4rem`); a borda direita de "Sobre" é 270,4 px e a esquerda de "EN" também é 270,4 px, gap zero. O e2e do pacote confere 320, 768 e 1280.
Correção:
```css
.h1__name { flex: 1 1 100%; min-width: 0; font-size: clamp(var(--frog-pixel-lg), 9.6vw, var(--frog-pixel-2xl)); }
.bar { column-gap: var(--frog-space-3); }
.nav { min-width: 0; overflow-x: auto; }
```
A correção de fundo é a B2 (a navegação vai para o `AppShell`).

**B2. Abaixo de 960 px não existe navegação entre telas, e o case não tem caminho de volta.**
Onde: `pt-768.png`, `home/390x844.png`, `work/1440x900.png`; `.rail { display: none }` (index.html:135).
Reproduzir: 768 px, qualquer página. O trilho some sem gaveta; só sobra rolar ou a tecla ↓, que não existe no toque. Em `/work/onofre-ai-sales-agent` nada diz "você está em Work > Onofre" além do sublinhado do menu.
Correção: a receita "Moldura" do pacote é o `AppShell` (barra em cima, lateral ao lado ou na gaveta, página e rodapé). Ele já troca a lateral por gaveta abaixo de 60rem (os mesmos 960 px), traz o link de pular e o `<main>`. No case, um `Breadcrumb` acima do título.
```js
import { AppShell, Breadcrumb, Button, Link, NavList, Stepper } from "@niloodev/frog-ui";

html`<${AppShell}
  brand=${html`<a className="brand" href=${href(base || "/")} aria-label="niloo.dev">NILOO<span aria-hidden="true">_</span></a>`}
  actions=${html`<nav className="nav" aria-label=${ui.mainNav}>
      <${Link} variant="quiet" href=${href(`${base}/work`)} aria-current=${isWork ? "page" : undefined}>${ui.work}<//>
      <${Link} variant="quiet" href=${href(`${base}/projects`)} aria-current=${isProjects ? "page" : undefined}>${ui.projects}<//>
      <${Link} variant="quiet" href=${href(`${base}/about`)} aria-current=${isAbout ? "page" : undefined}>${ui.about}<//>
    </nav>
    <${Button} size="sm" variant="ghost" href=${href(mirror)} hrefLang=${otherLang} lang=${otherLang} aria-label=${ui.otherLabel}>${ui.other}<//>`}
  sidebar=${rail}
  menuLabel=${ui.screens}
  skipLabel=${ui.skip}
>
  ${crumbs}
  <div className="track" ref=${track}>…</div>
<//>`

const crumbs = depth > 1 && html`<${Breadcrumb} label=${ui.youAreHere} items=${[
  { label: ui.home, href: href(base || "/") },
  { label: isWork ? ui.work : ui.projects, href: href(`${base}/${isWork ? "work" : "projects"}`) },
  { label: page.meta.short || page.h1 },
]} />`;
```
O palco precisa se ajustar à barra `sticky` (em vez de `fixed`): `.stage { top: 0; height: calc(100vh - var(--bar)); }` e `.slot { top: 0; }`. Teste o `sticky` dentro de `.frog-shell__page` antes de seguir; se o pacote cortar o `sticky` com `overflow`, o conserto é no pacote, não aqui. A barra `.next` continua fixa fora do `AppShell` (é um painel de estado, não rodapé de página).

### Importante

**I1. A marca estoura a barra e o anel de foco vira uma caixa de 272 x 76 px.**
Onde: `crop-bar.png`, `tab-2.png`; `.brand` (index.html:32).
Medido: `font-size` 44 px com `line-height` 72,6 px numa barra de 52 px; o "_" encosta na borda de baixo. O `<a>` ocupa a coluna inteira do grid (272 px), e o anel desenha a coluna toda.
```css
.brand { justify-self: start; line-height: var(--frog-leading-none); letter-spacing: var(--frog-tracking-wide); }
```
`Logo` não serve aqui: sem `mark` ele desenha o `FrogMark`, que o portfólio proíbe.

**I2. `Reveal` em tudo, e três animações por troca.**
Onde: `Screen` (app.js:147-148). São 11 `Reveal` na home; cada troca toca o tubo (260 ms), o `glitch` no título (720 ms) e o `crt` no conteúdo inteiro (560 ms). O pacote diz "uma vez, e nunca em tudo" e `crt` é para painéis; aqui o conteúdo é texto corrido, não painel, e o tubo já é a entrada do painel.
```js
function Screen({ title, id, sha, index, active, phase, children }) {
  const shown = REDUCED ? true : active && phase === "on";
  return html`<section id=${id} className="screen" aria-labelledby=${`${id}-h`} data-index=${index}>
    ${title && html`<div className="commit" aria-hidden="true">commit ${sha}</div>`}
    ${title && html`<${Reveal} effect="glitch" shown=${shown} repeat=${true}>
      <${Heading} level=${2} size="lg" id=${`${id}-h`} tabIndex="-1">${title}<//>
    <//>`}
    <div className="screen__content">${children}</div>
  </section>`;
}
```
`repeat` fica porque o `STAGE.md` pede "uma vez por entrada"; se você preferir a leitura literal do pacote ("uma vez"), tire o `repeat`. É decisão sua.

**I3. Tipo e movimento com valores crus (regra 7 do `RULES.md`).**
Onde: `.h1` 2.5 a 4.5rem, `.h1__name` 4 a 8.6rem, `.h1__role` 2 a 3.4rem, `.h2` 2.4 a 3.6rem (index.html:84-93); `tube-off 140ms ease-in`, `tube-on 260ms cubic-bezier(.2,.72,.3,1)` (index.html:63-65) e `140 + 70` no JS (app.js:202); `letter-spacing: 1px` (index.html:32).
Correção: títulos pelo `Heading` (I4). Tempos pelos tokens, que ainda zeram sozinhos com movimento reduzido:
```css
.slot.is-off { animation: tube-off var(--frog-dur-fast) ease-in both; }
.slot.is-on { animation: tube-on var(--frog-dur-slow) var(--frog-ease-out) both; }
.slot.is-on::after { animation: tube-flash var(--frog-dur-slow) var(--frog-ease-out) both; }
```
```js
const ms = (token) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(token)) || 0;
setTimeout(() => { setActive(idx); setLeaving(-1); setPhase("on"); }, ms("--frog-dur-fast") + ms("--frog-dur-fast") / 2);
```

**I4. `Heading` e `Text` importados e não usados; títulos e parágrafos feitos à mão.**
Onde: app.js:7, 135-136, 147; `.h1`, `.h2`, `.p`, `.entry__meta`.
Correção: `h2` vira `Heading level={2} size="lg"` (I2). Título do case e do projeto: `Heading level={1} size="xl"` (já tem `text-wrap: balance` e a escala `pixel-lg` a `pixel-xl`). Na home, o `h1` dividido pode continuar próprio, mas com os tamanhos da escala:
```css
.h1__role { font-size: var(--frog-pixel-lg); }
.h1 { font-size: clamp(var(--frog-pixel-lg), 5vw, var(--frog-pixel-xl)); }
```
Metadados: `<${Text} as="p" size="sm" color="dim">`.

**I5. Fatos em lista de marcadores e em parágrafo corrido; tabela de duas colunas feita à mão.**
Onde: `about/1440x900.png` (Quick facts), `work/1440x900.png` (By, Company, Period, Role, Status, Stack num parágrafo com "·"), `about-stack.png` (Technology, Where).
Correção: `DescriptionList` para tudo que é "rótulo: valor".
```js
const FACT = /^\*\*([^*]+?):\*\*\s*([\s\S]*)$/;
const isFacts = (items) => items.length > 1 && items.every((it) => FACT.test(it));
const toFacts = (items, key) => items.map((it, j) => {
  const [, label, value] = it.match(FACT);
  return { id: j, label, value: inline(value, `${key}-${j}`) };
});

// no Blocks:
if (b.t === "ul" && isFacts(b.items)) out.push(html`<${DescriptionList} key=${key} items=${toFacts(b.items, key)} columns=${2} divided />`);
// parágrafo de metadados do case ("**By:** … · **Company:** …"):
const parts = b.text.split(/\s·\s(?=\*\*)/);
if (b.t === "p" && isFacts(parts)) out.push(html`<${DescriptionList} key=${key} items=${toFacts(parts, key)} columns=${3} divided />`);
// tabela de duas colunas:
if (b.t === "table" && b.head.length === 2) out.push(html`<${DescriptionList} key=${key} direction="row" divided
  items=${b.rows.map((r, j) => ({ id: j, label: inline(r[0], `${key}-${j}l`), value: inline(r[1], `${key}-${j}v`) }))} />`);
```
Listas comuns: `List` com `marker="caret"` no lugar de `ul.list` (resolve também o marcador em vinho da I7).

**I6. O fósforo do nome vira uma mancha.**
Onde: `crop-hero.png`; `.h1__name { text-shadow: var(--frog-phosphor) }` (index.html:86). Com 137 px de corpo, `0.5em` dá 69 px de desfoque de um vinho escuro a 28%: aparece um retângulo turvo atrás do nome, mais escuro que o fundo. O brilho no título de abertura é permitido; a receita do `Heading glow` usa duas camadas curtas.
```css
.h1__name { text-shadow: 0 0 0.04em var(--frog-accent-glow), 0 0 0.32em var(--frog-accent-glow); }
```

**I7. Vinho puro como enfeite.**
Onde: `home-4.png`, `about-6.png`; `.review { border-left: 2px solid var(--frog-accent) }` (index.html:112), `.list li::marker` em `accent-text` (index.html:99). O `DESIGN.md` do portfólio limita o vinho puro a preenchimento (botão primário, LED, barra acesa, fósforo); cinco barras vinho seguidas gastam o destaque que o botão primário e o trilho precisam.
```css
.review { border-left: 2px solid var(--frog-border-strong); }
.review__trailer { color: var(--frog-text-dim); }
```

**I8. Seletor de idioma chapado e alvos pequenos.**
Onde: `.lang` (index.html:38), `.nav a` (index.html:35). "PT" é uma caixa com borda ao lado de botões que são teclas; nav com 29 px e idioma com 30 px de altura, e o pacote só aumenta os alvos dos componentes dele em ponteiro grosso.
Correção: `Button size="sm" variant="ghost"` com `href` (código na B2). Para os links do menu, enquanto forem próprios:
```css
@media (pointer: coarse) { .nav a { display: inline-flex; align-items: center; min-height: 44px; } }
```

**I9. Trilho feito à mão.**
Onde: `.rail` (index.html:41-52, app.js:293-303).
Opções do pacote, com o custo de cada uma:

| Peça | Ganha | Perde |
|---|---|---|
| `Stepper direction="column"` com `current={active}`, `steps={screens.map((s) => ({ label: s.label, description: s.sha }))}`, `onStepSelect={goTo}` | Feito, atual e pendente já desenhados; `aria-current`; o visual de grafo continua | Só volta para telas feitas: pular para frente fica com a rolagem e o teclado |
| `NavList label={ui.screens} sections={[{ items: screens.map((s) => ({ id: s.id, label: s.label })) }]} activeId={screens[active].id} onSelect={(id) => goTo(indexOf(id))}` | Pula para qualquer tela, mesma peça da lateral de app, vai para a gaveta do `AppShell` | Perde o grafo e o hash |

Recomendo o `Stepper`. Se pular para frente for obrigatório, a correção é no pacote (uma opção no `Stepper` para escolher qualquer passo), não CSS daqui. A decisão é sua.

### Detalhe

**D1. Hash do próximo em 1,7:1.** `.next__sha` e `.review__trailer` usam `text-faint`, que o pacote reserva para o decorativo. Estão com `aria-hidden`, mas são texto que se lê. Troque por `text-dim`.

**D2. Voz da interface.** Os textos de `UI` (app.js:16-19) estão em caixa baixa e em fragmento. Segunda pessoa e sentence case:
```js
en: { work: "Work", projects: "Projects", about: "About", other: "PT", otherLabel: "Ler em português", next: "Next", last: "End of the log", screen: "Screen", of: "of", key: "to go on", screens: "Screens on this page", mainNav: "Main", home: "Home", youAreHere: "You are here", head: "HEAD", skip: "Skip to the content" },
pt: { work: "Cases", projects: "Projetos", about: "Sobre", other: "EN", otherLabel: "Read in English", next: "Próximo", last: "Fim do log", screen: "Tela", of: "de", key: "para seguir", screens: "Telas desta página", mainNav: "Principal", home: "Início", youAreHere: "Você está aqui", head: "HEAD", skip: "Pular para o conteúdo" },
```
O trilho hoje se chama só "Screen" (app.js:293).

**D3. Tempero demais na home.** "NILOO_" (o `_`) e "(HEAD -> main)" (o `>`) na mesma tela; a regra é no máximo um. Escolha um: a marca fica com o `_` e a linha do commit vira `commit 7d2430e (HEAD, main)`, ou o contrário. Gosto, mas a regra é do pacote.

**D4. "(niloodev)," solto.** A vírgula fica pendurada no fim da linha do nome (`crop-hero.png`). Mantenha o texto do `h1` (SEO e leitor de tela) e só mude o lugar: `.h1__handle { flex-basis: 100%; }` leva o handle para baixo do nome, junto do cargo, e a vírgula deixa de ficar sozinha. Gosto.

**D5. Vazio em 768.** `pt/768x1024.png`: ~250 px vazios em cima do hero (`justify-content: center` na primeira tela). Em retrato, alinhe em cima: `@media (orientation: portrait) { .slot:first-child .slot__inner { justify-content: flex-start; padding-top: var(--frog-space-8); } }`.

**D6. Título do case em três linhas de 72 px.** `work/1440x900.png`. Com `Heading size="xl"` e `text-wrap: balance` ele fica em duas linhas mais iguais; para títulos acima de ~50 caracteres, `size="lg"`.

**D7. "All case studies" perdido no fim do parágrafo.** `home-1.png`. O `SectionHead` tem `action`: `<${SectionHead} title=${title} level=${2} action=${html`<${Link} href=…>All case studies<//>`} />`. Se adotar, o `Reveal` envolve o `SectionHead` inteiro.

**D8. `STAGE.md` pede `ScrollMeter`, o protótipo usa `ProgressBar`.** O `ProgressBar` com `label` está melhor: o `ScrollMeter` é `aria-hidden`, mede a porcentagem da página (não a tela) e só aparece depois de 60% da primeira tela. Atualize o `STAGE.md`, não o código.

## Peças do pacote: usar ou não

| Peça | Veredito |
|---|---|
| `AppShell` / `Topbar` | Usar (B2) |
| `Heading`, `Text` | Usar (I4) |
| `DescriptionList` | Usar (I5) |
| `List` | Usar (I5, I7) |
| `Breadcrumb` | Usar no case e no projeto (B2) |
| `Stepper` ou `NavList` | Usar no trilho (I9) |
| `SectionHead` | Opcional (D7) |
| `Card` | Não nas entradas do log: a descrição tem links e `Card href` não aceita links dentro. Sete painéis empilhados também pesariam mais que as linhas de hoje |
| `Timeline variant="plain"` | Alternativa para as entradas do Featured work, mas faria duas linhas do tempo lado a lado com o trilho. Não recomendo |
| `Window`, `Titlebar` | Não: não há moldura de app nem terminal nesta versão |
| `ScrollMeter` | Não (D8) |
| `Logo` | Não: sem `mark` desenha o sapo |

## Os três maiores ganhos

1. `AppShell` com o trilho na lateral (B2 + I9): resolve navegação no celular, a marca, o seletor de idioma e metade da nota de consistência de uma vez.
2. `Heading` + `DescriptionList` (I4 + I5): tira os tamanhos crus e transforma as paredes de "·" em fatos que se leem de relance.
3. Só o `glitch` no título e tempos por token (I2 + I3): a troca de tela fica com a cara do tubo, não de três efeitos somados.

## Preservar

O conceito de log com hash por tela e o "next:" no rodapé; o vinho só no fósforo, no botão primário e no ponto ativo, com o ciano só em link.

## Capturas abertas

`home/1440x900.png`, `home/390x844.png`, `about/1440x900.png`, `work/1440x900.png`, `proj/1440x900.png`, `pt/1280x800.png`, `pt/768x1024.png`, `pt/320x640.png`, `home-featured/1440x900.png`, `home-reviews/1440x900.png`, `home-stack/1440x900.png`, `pw/home-1.png`, `pw/home-2.png`, `pw/home-3.png`, `pw/home-4.png`, `pw/home-5.png`, `pw/about-6.png`, `pw/about-7.png`, `pw/tab-2.png`, `pw/tab-6.png`, `pw/tab-9.png`, `pw/pt-320-s2.png`, `pw/pt-768-s2.png`, `pw/crop-hero.png`, `pw/crop-bar.png`, `pw/about-stack.png`. Base: `/tmp/claude-1000/s/451353419862/scratchpad/frogshots/`.
