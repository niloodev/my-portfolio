# v4 contra o frog-ui: revisão com a rubrica do design-critic

Rodada única da skill `design-review` do frog-ui (`frog-ui/.claude/skills/design-review/SKILL.md`), com a rubrica de `frog-ui/.claude/agents/design-critic.md` (10 eixos, régua média 9 e nenhum eixo abaixo de 8), Nielsen e carga cognitiva de `impeccable/reference/critique-rubric.md`. Fontes: `frog-ui/docs/DESIGN.md`, `docs/RULES.md`, `HANDBOOK.md`, o `DESIGN.md` do portfólio e `design/NAV-STUDY.md` (decisões do Ezequiel para a v4). A direção (área de trabalho retrô, barra de menu para páginas, barra de tarefas para telas, ícones só na home, janelas de verdade, CRT por janela) está aprovada e não entra em julgamento; aqui se julgam a execução, a fidelidade ao pacote e o cumprimento das decisões da v4.

Nada foi corrigido: o pedido era só o relatório. Nenhum outro arquivo mudou.

**Em 3 segundos (1280 x 800):** "dev sênior com um computador próprio": nome em fósforo, janelas com `_ □ ×`, menu no topo e telas embaixo. Lê como sistema operacional de verdade, não como página que rola. O que estraga: cinco ícones acesos em verde disputando com o nome e, em outras páginas, texto que encolhe até ficar miúdo.

## 1. Notas

| Eixo | Nota | Por quê |
|---|---|---|
| Impacto | 9 | Janelas que se arrastam, minimizam, maximizam e fecham, com o nome aceso: fica na memória. Puxam para baixo o banner com o sapo e a Lycaria branca |
| Hierarquia | 8 | Página no topo e tela embaixo ficou claro; mas cinco ícones acesos, a tela de contato chamada "Stack +1" e a home sem "você está aqui" |
| Densidade e ritmo | 7 | Janelas centradas na vertical fazem a linha de topo pular a cada tela (56, 220, 278 px); quadrante vazio nas aberturas de case; janela maximizada com poço vazio |
| Tipografia | 7 | O ajuste encolhe o texto de 14 px até 10,1 px; títulos de janela em Silkscreen com frases inteiras, cortadas; H1 do case em cinco linhas em 320 |
| Cor e luz | 8 | Só tokens, link ciano, `danger` só no erro; verde demais aceso ao mesmo tempo e a metade branca da Lycaria |
| Material | 8 | Menu e barra de tarefas agora são painel, janelas com a receita "sem moldura"; o PT continua uma terceira forma e há glifos Unicode no lugar dos ícones do pacote |
| Usabilidade | 7 | No desktop, ótimo. No celular, três camadas de navegação, telas só pelas setas, alvos de 30 px e o contato atrás de uma segunda aba |
| Movimento | 7 | O CRT volta a tocar a cada retorno à mesma tela e passa do teto de 0,8 s: as duas coisas contrariam a decisão da v4 |
| Conteúdo | 8 | Textos específicos e críveis; três nomes para cada case, "+1" sem explicação, erro do terminal sem próximo passo |
| Consistência | 8 | Abas em frase e `ls` uniforme; ainda uma classe interna `.frog-*` no CSS, primário só em link interno e `▾ ‹ › ↺` ao lado dos ícones do pacote |

**Média 7,7.** Abaixo da régua (média 9, nenhum eixo abaixo de 8). Quatro eixos em 7.

**Nielsen (0 a 4):** status 3, mundo real 3, controle 3, consistência 3, prevenção 3, reconhecimento 3, flexibilidade 4, estética 3, erros 3, ajuda 3. **Total 31/40** (v3: 28).

**Carga cognitiva:** 2 itens falham (poucas escolhas e controles repetidos) = moderada. A home em 1280 mostra 5 ícones, 3 itens de menu, PT, 5 abas, 2 setas, 2 botões, o campo de e-mail, 1 link e 9 botões de janela (3 por janela). Em About, 7 abas.

**Pessoas:**
- **Quem decide em três minutos (tech lead ou recrutador, notebook 1366 x 768):** abre About e lê o texto principal a 10,1 px (escala 0,72); clica em `contact.txt` e cai numa tela cuja aba diz "Stack +1", com o foco no título "Stack".
- **Quem usa com o polegar (390):** vê Menu, uma fileira de abas de janela (`whoami.txt`, `frog-ui-banner.png`, `terminal: nilo...` cortada) e embaixo um botão largo com o nome da tela atual que não faz nada; as telas só se alcançam pelas setas. Na última tela, o "Let's talk" está atrás da aba `lets-talk.md`; em Projects as imagens ficam escondidas atrás de abas com nome de arquivo.

## 2. O que mudou desde a v3

| v3 | Situação na v4 | Evidência |
|---|---|---|
| B1 terminal cobre o whoami em 1280 | **Corrigido** | `home-1280x800`: whoami acaba em 750, terminal começa em 768 |
| I1 abas que transbordam | **Corrigido no desktop** (encolhem com reticências). **Fica no celular:** a lista de telas não está em menu nenhum | `.task { flex: 0 1 auto; max-width: 220px }`; `menu-320` só lista páginas |
| I2 foco das abas cortado | **Corrigido** | `.task:focus-visible { outline-offset: -2px }` |
| I3 ícones feitos à mão | **Quase corrigido:** glifos do pacote, sem borda nem sombra, `about.md` e o `ExternalLinkIcon` no github. **Fica:** os cinco acesos em `accent-text` | `hover-icon` |
| I4 barra fora da família | **Corrigido** (painel com `panel-sheen` e `panel-edge`). **Fica:** o PT, caixa de borda ao lado de botões fantasma | `index.html:41` |
| I5 reveal em tudo e repetido | **Não corrigido**, e agora contraria decisão explícita da v4 ("sem repetir ao voltar") | `back-300`: janelas da home no meio do CRT ao voltar |
| I6 dois cursores | **Corrigido** (`NILOO` sem sublinhado, H1 sem cursor onde há terminal) | `home-1280x800` |
| I7 dois primários | **Corrigido na home** (o Iniciar saiu). **Fica:** nas páginas de projeto a ação principal ainda é só um link | `project-frogui-1440`: "Docs and showcase" |
| I8 terminal | **Corrigido:** `ls` em ordem de ano, mesma listagem no `ls` e na semente, erro de `open` agora é "no such file". **Fica:** o erro não diz o próximo passo | `term` |
| I9 linhas de arquivo | **Corrigido** (`FileIcon`, sem hover enganoso) | `home-featured-1440` |
| I10 rolagem sem pista | **Corrigido no desktop** (o ajuste evita rolagem; medi nenhuma janela rolando em 1280, 1366 e 1440). **Fica no celular** | `home-320`, `onofre-320`: texto cortado sem pista |
| I11 visualizadores | **Corrigido** a faixa de 4 px. **Novo:** o banner do frog-ui (1600 x 560) cortado nas laterais pelo quadro 2:1 | `projects-1440`, `home-open-source-1440` |
| I12 janela de Projects meio vazia | **Corrigido** (a janela tem a altura do texto). O vazio passou para fora dela | `projects-1440` |
| I13 contato sem ação | **Parcial:** `CopyField` com o e-mail; ainda sem botão primário | `home-end-1440` |
| D1 títulos com slug do h3 | **Não corrigido**, e piorou: viraram Silkscreen em caixa alta | `onofre-whatidid-1440` |
| D2 abas em frase | **Corrigido** | |
| D3 dica da bandeja | **Corrigido** (saiu) | |
| D4 raio cru | **Corrigido** | |
| D5 alvos de 30 px no celular | **Não corrigido** (abas de janela, aba atual, PT) | medido em 320 com toque |
| D6 H1 do case em 320 | **Não corrigido** (cinco linhas) | `onofre-320` |
| D7 Lycaria branca | **Não corrigido** | `projects-1440` |
| D8 banner com o sapo | **Não corrigido** (gosto; o dono decide) | `home-1440` |
| D9 `100vh` | **Não corrigido** | `index.html:27` e `:60` |
| D10 código morto | **Parcial:** o ternário saiu, `Avatar` ainda importado sem uso | `app.js:16` |

Resumo: 9 corrigidos, 8 parciais, 7 não corrigidos.

## 3. Achados

### Bloqueia

**B1. O texto encolhe até 10 px.** O `fitDesk` reduz a área de trabalho inteira para caber, e numa segunda passada desce até 0,72. Medido (corpo de 14 px):

| Viewport | Tela | Escala | Corpo |
|---|---|---|---|
| 1366 x 768 | About, abertura | 0,72 | 10,1 px |
| 1366 x 768 | About, Education | 0,77 | 10,8 px |
| 1280 x 800 | About, abertura | 0,76 | 10,6 px |
| 1280 x 800 e 1366 x 768 | Home, Featured work | 0,80 | 11,2 px |
| 1440 x 900 | About, abertura | 0,83 | 11,6 px |

Os metadados (`text-xs`) chegam a ~9 px. A decisão da v4 aceita encolher quando a área passa "até ~25%", o que dá 0,8: a segunda passada (0,72) vai além do aprovado. E a causa em About é de composição: a coluna principal leva o texto, "Quick facts" e mais dois parágrafos, enquanto a lateral só tem a foto (`about-1280x800`: metade direita vazia).

Correção (as duas primeiras cumprem o que já foi aprovado):
1. Apagar a segunda passada em `fitDesk` (`app.js:233-234`, a linha com `0.72`).
2. Levar os "Quick facts" para uma janela de propriedades na lateral, o mesmo molde dos cases (princípio 4 do NAV-STUDY). Em `HeroDesk`:
```js
const factsAt = page.intro.findIndex((b) => b.t === "ul" && factItems(b.items));
const facts = factsAt >= 0 ? page.intro[factsAt] : null;
const factsHead = facts && /^\*\*[^*]+\*\*$/.test(page.intro[factsAt - 1]?.text || "") ? page.intro[factsAt - 1] : null;
const body = page.intro.filter((b) => b !== meta && b !== facts && b !== factsHead);
// depois da foto:
if (facts) { side.push(html`<${Win} key="facts" id="facts" title=${ui.props} order=${2} className="win--props"><${Blocks} blocks=${[facts]} k="facts" ui=${ui} /><//>`); sideW += facts.items.length * 180; }
```
3. **Decisão do Ezequiel:** piso de leitura em 0,88 (14 px vira 12,3 px) no lugar de 0,8, e o que ainda sobrar rola dentro da janela com pista. Em `fitDesk`, `clamp(s * (h / (n + 12)), 0.88, 1)`; no corpo que ganhou `maxHeight`, `f.b.dataset.scroll = "more"` (e `delete b.dataset.scroll` dentro de `free`); no `Win`, `onScroll=${(e) => { const b = e.currentTarget; b.dataset.scroll = b.scrollTop + b.clientHeight < b.scrollHeight - 2 ? "more" : ""; }}`; e no CSS:
```css
.win__body[data-scroll="more"] { mask-image: linear-gradient(to bottom, var(--frog-black) 85%, transparent); }
```

**B2. O CRT repete a cada volta e passa do teto.** Decisão da v4: "CRT janela por janela continua, com teto (tudo ligado em até ~0,8 s) e sem repetir ao voltar para a mesma tela". Hoje o `Reveal` vai com `shown={on}` e `repeat={true}`: `back-300` mostra a home inteira reacendendo ao voltar de Featured work. O atraso é `90 + min(order * 70, 210)`, então a última janela acende aos 300 + 560 = 860 ms da entrada, ou ~1,02 s depois do clique (somando os 160 ms da saída). E o CSS usa a classe interna `.frog-reveal` (`index.html:177`), que as regras do portfólio proíbem.

Correção:
```js
// Screen
const seen = useRef(false);
useEffect(() => { if (!on) return undefined; const t = setTimeout(() => { seen.current = true; }, 900); return () => clearTimeout(t); }, [on]);
const ctx = useMemo(() => ({ st, api, on, ui, refit, frontId, again: seen.current }), [st, api, on, ui, refit, frontId]);
// Win: ler `again` do contexto
delay=${REDUCED ? 0 : Math.min(order * 60, 180)}
className=${"win " + (again ? "is-seen " : "") + ...}
```
```css
.win.is-seen[data-state="shown"] { animation: none; }
@media (prefers-reduced-motion: no-preference) {
  .screen .win[data-state="leaving"] { animation-duration: 160ms; }
}
```
(Apagar a regra com `.frog-reveal`. A última janela passa a acender em 180 + 560 = 740 ms da entrada.)

### Importante

**I1. A linha de topo das janelas pula a cada tela.** `.desk { align-content: safe center }` centra na vertical: a abertura começa em 56 px, "What people say" em 220, "What I did" em 258, "Result" em 278, com faixas vazias em cima e embaixo (`home-reviews-1440`, `onofre-result-1440`). A cada passo de scroll o olho procura onde a tela começa, e um sistema operacional não centra janelas. A decisão da v4 já pede topo para a tela de uma janela só; estender a todas dá um ritmo só.
```css
.desk { align-content: start; }
```
(e apagar `.desk--hero { align-content: start; }`, que vira redundante).

**I2. A tela de contato se chama "Stack +1".** O ícone `contact.txt` leva à tela cuja aba diz "Stack +1", e o foco cai no título "Stack" (medido). No celular, a janela da frente dessa tela é Stack e o "Let's talk" fica atrás da aba `lets-talk.md` (`home-end-390`). E a tela de contato ainda não tem um botão primário (v3 I13).
Correção:
```js
const hasMail = (s) => JSON.stringify(s.blocks).includes("mailto:");
// Page: calcular contactId antes de `screens` e usar no rótulo
label: sc.hero ? ui.overview : (sc.secs.find(hasMail) || sc.secs[0]).title,
// DocWin recebe `lead` em vez de calcular; em SectionDesk:
lead=${sc.secs.some(hasMail) ? hasMail(s) : sc.secs.indexOf(s) === 0}
// Actions: botão primário quando a linha não tem link interno
${mail && !internal.length && html`<${Button} variant="primary" href=${mail.url}>${ui.email}<//>`}
```
com `email: "Email me"` / `"Mande um e-mail"` em `UI`.

**I3. Celular: três camadas de navegação e "onde estou" some.** Menu (páginas), fileira de abas de janela e a barra de baixo com só a tela atual, esticada, que não faz nada ao tocar. As telas só se alcançam pelas setas; o caminho (`.crumbs`) some abaixo de 700 px, então nada diz em que página se está. O princípio 7 do NAV-STUDY pede "uma navegação só (menu), sem empilhar camadas", e a decisão "no celular, a janela da frente maximizada" cria a fileira de abas: os dois se contradizem, e isso é **decisão do Ezequiel**. O que não depende dela:
- A aba atual vira o menu das telas, que é para cima:
```js
html`<${DropdownMenu} label=${ui.screens} side="top" className="tasks__phone"
  items=${[{ type: "heading", label: ui.screens, single: true }, ...screens.map((s, i) => ({ label: s.label, checked: i === target, onSelect: () => goTo(i) }))]}
  trigger=${html`<${Button} variant="outline" size="sm">${screens[target].label} <${ChevronUpIcon} size=${14} /><//>`} />`
```
```css
.tasks__phone { display: none; }
@media (max-width: 700px) { .task { display: none; } .tasks__phone { display: flex; flex: 1; } }
```
- O botão do menu diz a página: `${ui[where] || ui.menu}` no lugar de `${ui.menu}`.
- Alvos de toque nas peças feitas à mão (o pacote não alcança):
```css
@media (max-width: 700px) and (pointer: coarse) {
  .screen:has(.switch) { --switch-h: 52px; }
  .switch { height: 48px; }
  .switch__item, .task { min-height: 44px; }
}
```
- Se o Ezequiel aceitar mudar a decisão: no celular, as janelas da tela em coluna, rolando dentro da tela, sem a fileira de abas; as imagens dos projetos voltam a aparecer sem toque.

**I4. Cinco ícones acesos disputam com o nome.** Ícone é atalho; os cinco em `accent-text` somam com o nome, a borda da janela ativa e a aba ativa: verde demais aceso ao mesmo tempo ("Brilho: só em foco, botão primário, item ligado e marca").
```css
.icon__glyph { color: var(--frog-text-body); }
.icon:hover .icon__glyph, .icon:focus-visible .icon__glyph { color: var(--frog-accent-text); }
```

**I5. Títulos de janela em Silkscreen com frases inteiras.** Sem os pontos, o título da `Titlebar` é rótulo, "uma a três palavras"; Silkscreen é "nunca em frase". Hoje: `THE-AGENT-CAN-ONLY-READ-AND-PROPOSE.MD`, `REBUILT-THE-SITE-ON-PAYLOAD-CMS-BLOCK-BY-BLOCK.MD`, e cortados `EDUCATION-AND-L…` e `VIEWER: EZEQUIEL…` (`about-end-1440`, `about-1280x800`). O h3 logo abaixo repete o título.
Correção: no `PartsDesk`, `title=${`${s.id}/${String(sel + 1).padStart(2, "0")}.md`}`; na foto, `title="ezequiel-nilo.webp"` (sem o prefixo `viewer:`).

**I6. Banner do frog-ui cortado nas laterais.** A imagem tem 1600 x 560 (2,86:1) e o quadro é 2:1 com `cover`: "Browse components" e o texto do banner perdem as pontas (`projects-1440`, `home-open-source-1440`, `project-frogui-1440`).
```css
.viewer__img--frame[src$="frog-ui-banner.png"] { aspect-ratio: 1600 / 560; }
```

**I7. Nas páginas de projeto a ação principal é um link.** `Actions` só faz botão de link interno; "Docs and showcase" fica do mesmo peso que "npm" (`project-frogui-1440`). Correção em `Actions`, com `rest` declarado com `let`:
```js
const first = !internal.length && !mail ? rest.shift() : null;
${first && html`<${Button} variant="primary" href=${href(first.url)} target=${isExternal(first.url) ? "_blank" : undefined} rel=${isExternal(first.url) ? "noopener" : undefined}>${stripEmoji(first.label)}<//>`}
```

**I8. Aberturas de case com um quadrante vazio.** Em Onofre (1440), a coluna principal tem só a janela do texto e acaba em 362 px; a lateral leva propriedades e "The problem" até 758 (`onofre-1440`). Causa: `let mainW = weight(page.intro)` conta o bloco de propriedades, que vai para a lateral, e as propriedades pesam pelos caracteres, não pela altura das linhas.
```js
let mainW = weight(body);
if (meta) { side.push(/* igual */); sideW += metaFields(meta.text).length * 180; }
```
Com isso "The problem" desce sob o texto e as colunas fecham perto da mesma altura.

### Detalhe

| # | Onde | Problema | Correção |
|---|---|---|---|
| D1 | Home, barra de menu | Nada marca a home como página atual: `.brand.is-on` não tem estilo e o caminho embaixo é só `~` | `aria-current=${where === "home" ? "page" : undefined}` no `.brand` e `.brand[aria-current="page"] { background: var(--frog-surface-well); }` |
| D2 | Abas | "+1", "+2", "+3" não dizem o quê | `title=${sc.secs.map((s) => s.title).join(", ")}` no botão da aba e o mesmo texto em `.sr-only` |
| D3 | Menu, pager, estante | `▾`, `‹ ›` e `↺` em Unicode ao lado dos ícones do pacote | `ChevronDownIcon`, `ChevronLeftIcon` e `ChevronRightIcon`, `UndoIcon` (`size=${14}`) |
| D4 | Janela maximizada | O visualizador maximizado deixa um poço vazio embaixo da imagem; a estante de reabrir cobre o pé da janela (`win-max`) | `.win.is-max .viewer__img { height: 100%; object-fit: contain; }` e `.screen:has(.shelf) .win.is-max { bottom: calc(var(--frog-control-sm) + var(--frog-space-3)); }` |
| D5 | Terminal | `open blah` diz "no such file" e para | `err(\`${v}: ${arg}: ${ui.noFile}. ${ui.tryLs}\`)`, com `tryLs: "Try ls work or ls projects."` / `"Tente ls work ou ls projects."` |
| D6 | Menu Work | Três nomes para o mesmo case: "AI sales agent in Slack with human approval" (menu), `onofre-ai-sales-agent` (ls e caminho), "Onofre: an AI sales agent..." (H1). É gosto | Usar no menu o mesmo título do H1 até os dois pontos, ou o slug como em Projects |
| D7 | Barra de menu | O PT é uma caixa de borda, terceira forma ao lado dos botões fantasma; no celular o Menu repete "Português" | `<${Button} variant="ghost" size="sm" href=... hrefLang=... lang=... aria-label=${ui.other}>`, sem `.lang`; tirar o idioma do menu do celular |
| D8 | `onofre-320` | H1 do case em cinco linhas de `pixel-lg` | `@media (max-width: 400px) { .h1:not(.h1--split) { font-size: var(--frog-pixel-md); } }` |
| D9 | Propriedades | Viúvas: "Lead" sozinho em About 1280, "professional)" em 390 | `.win--props dd { text-wrap: pretty; }` (some de todo com B1.2) |
| D10 | CSS | `100vh` no celular | `#root { min-height: 100dvh; }` e `.stage { height: 100dvh; }` |
| D11 | `app.js:16` | `Avatar` importado sem uso | Remover |
| D12 | Imagens | Metade branca da Lycaria estoura; o banner mais visto do site traz o sapo que a marca tirou. Gosto, é do produto | Recorte escuro da Lycaria; capa do frog-ui sem o mascote |

## 4. O que o detector achou

`scan.mjs` rodado sobre `/`, `?p=/work/onofre-ai-sales-agent`, `?p=/projects` e `?p=/about`, em 1280 x 800 e 390 x 844. Observação: o `scan.mjs` usa `globSync` de `node:fs` e falha no Node 20 padrão da máquina; rodou com o Node 24 do nvm.

| Regra | Onde | Leitura |
|---|---|---|
| `content-hidden-at-rest` (erro) | About, 1280 e 390: ~80% do texto com `visibility: hidden` | É o palco: só a tela atual aparece. Para o site em Next: todo o texto no HTML do servidor, e as telas ocultas continuam fora da árvore de acessibilidade (só se chega por foco ou aba). Vale decidir com o Ezequiel se as telas ocultas viram `inert` em vez de `visibility: hidden` |
| `kicker-above-heading` | Título da janela sobre o H1 e o H2 | Falso positivo: é a barra de título. Exceção nova de identidade, para o Ezequiel aprovar |
| `gpt-thin-border-wide-shadow` | Todas as páginas, 1280 | Vem do `Window` do pacote (`shadow-lg`). Se for consertar, é no pacote, não no portfólio |
| `straggler` | About 1280 e 390 | D9 |

## 5. Os três maiores ganhos

1. **Ler sem esforço** (B1): tirar a passada de 0,72 e mover os "Quick facts" para a lateral resolve o eixo de tipografia em About, a página que o recrutador abre.
2. **Cumprir a v4 no movimento** (B2): uma marca `is-seen`, um atraso menor e a regra sem classe interna; o CRT vira entrada de tela, não pisca de novo.
3. **Uma linha de topo e o contato com nome** (I1, I2): `align-content: start` e o rótulo da tela pelo contato dão ritmo e levam quem decidiu direto ao e-mail.

## 6. Preservar

- Janelas de verdade (`Window` com `titlebarProps={{ flush: true, dots: false }}`, foco que traz para frente, arrastar, estante para reabrir) e o nome em fósforo: é a imagem que fica.
- Cor só por token, link em ciano, `danger` só no erro, e `Breadcrumb`, `DropdownMenu`, `Terminal`, `CopyField` e `DescriptionList` usados pela API.

## 7. Capturas abertas

`.impeccable/review/`: home-1280, home-1440, home-768, home-390, home-featured-1440, home-open-source-1440, home-reviews-1440, home-end-1440, home-end-390, onofre-1440, onofre-whatidid-1440, onofre-whatidid-390, onofre-result-1440, cheesecake-whatidid-1440, projects-1440, projects-390, project-frogui-1440, work-1440, about-1440, pt-1440. Próprias (`/tmp/claude-1000/s/451353419862/scratchpad/v4shots/`): home-1280x800, about-1280x800, about-end-1440, onofre-1024, onofre-320, onofre-reduced-2, home-320, menu-320, menu-work, hover-icon, tab-5, term, drag, win-shaded, win-closed, win-max, back-100, back-300, back-600. Total: 39. Medições de escala em 1440 x 900, 1366 x 768 e 1280 x 800 em oito páginas.

Não rodei o `impeccable-motion-reviewer` nem o roteiro `polish`: o movimento foi julgado por quadros (`back-100` a `back-600`) e pelo código do `Reveal`.

VEREDITO: refazer antes de mostrar
