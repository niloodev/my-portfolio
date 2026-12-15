# v3 contra o frog-ui: revisão com a rubrica do design-critic

Revisor novo, sem ler as críticas anteriores. Rubrica: `frog-ui/.claude/agents/design-critic.md` (10 eixos, régua média 9 e nenhum eixo abaixo de 8), com Nielsen, carga cognitiva e duas pessoas de `impeccable/reference/critique-rubric.md`. Fontes: `frog-ui/docs/DESIGN.md`, `docs/RULES.md`, `HANDBOOK.md` e o `DESIGN.md` do portfólio. A direção (área de trabalho retrô, barra de tarefas, Iniciar, ícones, terminal, visualizadores) está aprovada e não entra em julgamento; aqui se julgam a execução e a fidelidade ao sistema.

**Em 3 segundos (1280 x 800):** "dev sênior com um desktop de terminal próprio". O nome aceso fica na memória. O que estraga a primeira impressão: o terminal cobre o fim das linhas do texto principal, e cinco blocos verdes iguais à esquerda disputam com o nome.

## 1. Notas

| Eixo | Nota | Por quê |
|---|---|---|
| Impacto | 8 | Nome em fósforo e janelas marcam; ícones genéricos e banner ilegível no visualizador puxam para baixo |
| Hierarquia | 7 | Terminal sobre o texto em 1280, trilho de ícones aceso competindo, dois botões primários |
| Densidade e ritmo | 7 | Janela de Projects meio vazia, faixas vazias nos visualizadores, 6 janelas de peso igual em "What I did" |
| Tipografia | 8 | Papéis das fontes certos; cursor órfão e H1 de seis linhas em 320 |
| Cor e luz | 8 | Só tokens, links ciano, `danger` só no erro; verde demais aceso ao mesmo tempo |
| Material | 7 | Barra de tarefas chapada, abas e PT fora da família das teclas, faixa de 4px nos visualizadores |
| Usabilidade | 7 | Foco das abas cortado, abas que transbordam inalcançáveis com o mouse, erro errado no terminal |
| Movimento | 8 | CRT combina e respeita movimento reduzido, mas está em todas as janelas e repete a cada volta |
| Conteúdo | 8 | Textos específicos e críveis; `ls` fora de ordem, nomes de arquivo trocados, tela de contato sem ação |
| Consistência | 7 | A mesma coisa feita de dois jeitos: nomes das abas, `ls` com e sem ano, ícones, links e botões |

**Média 7,5.** Abaixo da régua (9, nenhum eixo abaixo de 8).

**Nielsen (0 a 4):** status 3, mundo real 3, controle 3, consistência 2, prevenção 3, reconhecimento 2, flexibilidade 4, estética 3, erros 2, ajuda 3. **Total 28/40.**

**Carga cognitiva:** 3 itens falham (agrupamento, poucas escolhas, foco único) = moderada. Em About a barra tem 9 abas + Iniciar + PT (11 opções). A home mostra 5 ícones, 6 abas, 2 botões e 4 links ao mesmo tempo.

**Pessoas:**
- **Quem decide em três minutos (tech lead ou recrutador):** em 1280 lê "and a", "safely" e "Prezensa" cortados pelo terminal; o `ls ~/work` com anos 2026, 2025, 2026, 2024... parece descuido justo na lista de cases.
- **Quem usa com o polegar (390):** vê Iniciar e uma aba e meia, sem pista de que há mais; abas com ~34px de altura; o Iniciar não lista as seções da página, então o único caminho para "Let's talk" é arrastar a barra às cegas.

## 2. Achados

### Bloqueia

**B1. O terminal cobre o texto do whoami em 1280.** `home1280`, recorte `crop-overlap.png`: a janela do terminal começa em x=706 e o whoami termina em x=752; somem o fim de "and a", "safely" e a vírgula depois de "Prezensa". Causa: `.desk--home .win--shell { margin-left: calc(-1 * var(--frog-space-8)) }` (sobreposição de 46px) com o texto do whoami ocupando a coluna toda abaixo de ~1400px. Em 1440 não acontece porque o `70ch` acaba antes.
Correção: reservar a faixa coberta dentro do whoami.
```css
.desk--home .win--who .hero__body,
.desk--home .win--who .h1 { padding-right: var(--frog-space-6); }
```

### Importante

**I1. Abas que transbordam não se alcançam com o mouse.** `about1280`: "Beyond work" some sob o PT e "Contact" fica fora; `768`, `390` e `320` cortam no meio da palavra, sem pista. `.task { flex: none }` impede encolher e `scrollbar-width: none` esconde a rolagem.
Correção: deixar encolher, com o nome inteiro no `title`, e esconder a dica quando falta lugar.
```css
.task { flex: 0 1 auto; min-width: 7ch; }
@media (max-width: 1360px) { .tray__hint { display: none; } }
```
E no Iniciar, um grupo com as telas da página: `{ type: "heading", label: ui.screens, single: true }` seguido de um item por tela com `checked: i === active` e `onSelect: () => goTo(i)`. No celular esse é o caminho do polegar.

**I2. Foco das abas cortado.** `tab-task.png`: do anel só aparecem as laterais, porque `.tasks { overflow-x: auto }` corta o `outline-offset: 2px`. A receita "Janela sem moldura" do pacote pede foco por dentro em barra.
Correção: `.task:focus-visible { outline-offset: -2px; }`.

**I3. Ícones da área de trabalho: cinco blocos iguais, feitos à mão.** Pasta, arquivo, link externo e contato têm o mesmo glifo (só um canto muda de raio), todos em `accent-deep` com borda acesa: o trilho grita mais que o H1 e não se reconhece o que é cada um. O `box-shadow: inset 0 -8px 0` é sombra crua, fora dos tokens de material. O hover e o atual têm o mesmo preenchimento verde.
Correção: usar os glifos do pacote, apagados, e acender só o atual.
- `FolderIcon` (work, projects), `FileIcon` (about), `TerminalIcon` ou um desenho com `tracePixels` (github), `InboxIcon` (contact), dentro de `.icon__glyph` sem borda nem sombra, `color: var(--frog-text-body)`.
- `.icon.is-on .icon__glyph { color: var(--frog-accent-text); }`; o rótulo cheio em `accent` só no `is-on`.
- Hover pela receita (um degrau de superfície): `.icon:hover .icon__label { background: var(--frog-surface-raised); color: var(--frog-text-strong); }`.
- Rótulo `about.txt` para `about.md` (a janela e a aba dizem `about.md`). O `github` abre outra aba sem o `ExternalLinkIcon` que todos os outros links externos mostram.

**I4. Barra de tarefas fora da família de materiais.** Painel sem `panel-sheen` nem `panel-edge`; as abas são caixas de borda 1px com `all: unset`; o Iniciar é tecla; o PT é uma terceira forma.
Correção:
```css
.taskbar { background: var(--frog-panel-sheen), var(--frog-surface-card); box-shadow: var(--frog-panel-edge); }
.task { border-color: transparent; background: transparent; }
.task:hover { background: var(--frog-surface-raised); }
```
A aba ativa mantém a linha `accent-text` embaixo (é o LED dela). O PT vira `Button variant="ghost" size="sm" href=...` com o mesmo `lang` e `hrefLang`.

**I5. Reveal em tudo, e de novo a cada volta.** São 15 `Reveal crt` só na home, com `repeat` e escalonamento; cada troca de tela apaga e reacende tudo (~700 ms). A receita do pacote diz "uma vez, e nunca em tudo", e o `DESIGN.md` do portfólio diz "só na entrada de tela, uma vez". O H1 não usa `glitch`, que é o efeito de título.
Correção (**decisão do Ezequiel**, porque a direção aprovada fala em janelas que "ligam uma a uma"): ligar uma a uma só na primeira visita de cada tela e mostrar direto nas voltas. Guardar as vistas em `const seen = useRef(new Set())` no `Page`, marcar no `commit`, e passar `shown={REDUCED || seen.current.has(i) || on}` com `repeat={false}`. Se quiser um título que sintoniza, `Reveal effect="glitch"` só no H1 da home.

**I6. Dois cursores e mais de um tempero na mesma tela.** A home tem `NILOO_`, o cursor do H1 e o caret do terminal. `Heading cursor` diz "One per screen"; RULES diz que `_` e `>` são no máximo um por tela. Em 320 o cursor cai sozinho numa linha e abre um buraco de ~60px (`home320`).
Correção: `cursor={false}` no H1 das telas com terminal (home, work, projects) e Iniciar sem o sublinhado: `NILOO`.

**I7. Dois botões primários.** O Iniciar fica sempre aceso em `primary` ao lado de "Case studies". O brilho do primário deve apontar a ação da tela.
Correção: Iniciar em `variant="outline"` com `lettering="pixel"`. E nas páginas de projeto a ação principal ("Docs and showcase" em `project-frogui-1440`) é só um link, porque `Actions` só faz botão de link interno: o primeiro link da linha vira `Button variant="primary"` também quando é externo.

**I8. Terminal: erro errado e listas desiguais.** `term-error.png`: `open blah` responde "command not found: open", mas `open` existe; o que falta é a página. `ls ~/work` mostra o ano de início e ordena pelo de fim, por isso sai 2026, 2025, 2026, 2024, 2022, 2023, 2022. O comando `ls projects` sai sem anos, a semente sai com.
Correção:
- Em `run`, quando `open` ou `cd` não acha: `say([{ id: ..., kind: "error", content: \`${ui.noPage} ${arg}. ${ui.tryLs}\` }])`, com `noPage: "No page called"` / `"Nenhuma página chamada"` e `tryLs: "Try ls work or ls projects."` / `"Tente ls work ou ls projects."`.
- Em `lsSeed`, ordenar pelo ano mostrado: `sort: /now|hoje/i.test(period) ? 9999 : Number(years[0] || 0)`, ou mostrar o período curto (`2025-now`).
- `ls` no `run` reaproveita `lsSeed(content, page, kind).slice(1)`.

**I9. Linhas de arquivo parecem checkbox e convidam a clicar onde não dá.** `home-featured-1440`: o `.file__icon` (quadrado contornado de 20 x 24) lê como caixa desmarcada. `hover-file.png`: a linha inteira ganha fundo no hover, mas só o título é link.
Correção: `FileIcon` do pacote em `text-dim` no lugar do quadrado. E escolher: tirar `.file:hover`, ou tornar a linha clicável pela receita do cartão (só o clicável levanta):
```css
.file { position: relative; }
.file__title a::after { content: ""; position: absolute; inset: 0; }
.file .p a { position: relative; z-index: 1; }
.file:hover { background: var(--frog-surface-raised); }
```

**I10. Rolagem dentro da janela sem pista.** "What I did" corta o texto no pé da primeira janela; Featured work corta o quarto item. Nada diz que há mais.
Correção: o pacote tem `ScrollMeter target={bodyRef}`; no `Win`, medir `scrollHeight > clientHeight` e passar `footer=${html\`<${ScrollMeter} target=${bodyRef} label=${ui.more} />\`}`.

**I11. Visualizadores com faixa escura de 4px e alturas desiguais.** `crop-viewer-edge.png`: o `.win__body { padding-right: var(--frog-space-1) }` vale também nas janelas `flush`, e a imagem e o terminal param 4px antes da borda direita. Em Projects o banner do frog-ui deixa ~60px de poço vazio embaixo e a Magista traz moldura própria.
Correção:
```css
.win--viewer .win__body, .win--term .win__body { padding-right: 0; }
.desk--projects .viewer__img { aspect-ratio: 16 / 9; max-height: none; object-fit: cover; }
.desk--projects .win--viewer { align-self: start; }
```

**I12. Projects: janela principal acesa com metade vazia.** `projects-1440`: ocupa duas linhas da grade e o texto acaba na metade.
Correção: `.desk--projects .win--lead { grid-row: auto; align-self: start; }`, ou pôr o terminal com `ls ~/projects` embaixo dela na mesma coluna, que dá uso ao espaço e repete o gesto da home.

**I13. A tela de contato termina sem ação.** `home-end-1440`: uma frase e três links pequenos no meio de uma área vazia. É a tela que mais importa para quem decidiu.
Correção: `Button variant="primary" href="mailto:..."` ("Email me" / "Mande um e-mail") e `CopyField` com o endereço, que é do pacote.

### Detalhe

| # | Onde | Problema | Correção |
|---|---|---|---|
| D1 | `onofre-whatidid-1440` | Títulos das janelas repetem o h3 como slug cortado ("rules-live-in-code-and-in-the-database-...") | `what-i-did/01.txt` a `06.txt` |
| D2 | Barra, todas as páginas | "whoami.txt", "about.md" ao lado de "Featured work": dois idiomas de nome | Abas em frase ("Who I am", "About"); nome de arquivo só no título da janela |
| D3 | Bandeja | "scroll for the next screen" em minúscula e visível na última tela | "Scroll for the next screen", some no fim; com teclado, `Kbd` com a seta |
| D4 | CSS | Raio cru: `.icon__label { border-radius: 2px }`, `.file__icon { border-radius: 2px 6px 2px 2px }` | `var(--frog-radius-sm)` (some de todo com I3 e I9) |
| D5 | Celular | Abas ~34px e PT ~30px de altura; o pacote cresce alvos, as peças feitas à mão não | `@media (pointer: coarse) { .task, .tray__lang { min-height: 44px; } }` |
| D6 | `onofre320` | H1 do case em seis linhas de `pixel-lg` | `@media (max-width: 400px) { .h1:not(.h1--split) { font-size: var(--frog-pixel-md); } }` |
| D7 | `projects-1440` | Metade branca da Lycaria estoura no tema escuro | Recorte escuro do arquivo, ou `object-position` no lado escuro |
| D8 | Visualizador da home | O texto do banner do frog-ui fica com ~6px, ilegível; e é a imagem mais vista do site com o sapo, que o portfólio tirou da marca. É do produto, então é gosto | Recorte só do logo, ou capa própria do frog-ui sem o mascote |
| D9 | `.stage`, `--desk-h` | `100vh` no celular põe o fim da tela sob a barra do navegador | `100dvh` |
| D10 | `app.js` | `Avatar` importado sem uso; `${s.hero ? s.title : s.title}` | Remover |

## 3. Os três maiores ganhos

1. **Cinco linhas de CSS** (B1, I1, I2, I11): o texto deixa de ser coberto, o foco aparece inteiro e as abas cabem em qualquer largura.
2. **Glifos do pacote nos ícones e nas linhas de arquivo** (I3, I9): o trilho para de gritar, cada ícone diz o que é e a página para de parecer feita à mão.
3. **Uma vez, um cursor, um primário** (I5, I6, I7): menos coisa acesa ao mesmo tempo, que é o que o pacote chama de maduro.

## 4. Preservar

- Cor só por token (nenhum hex, nenhuma classe interna `.frog-*`), links em ciano, `danger` só no erro do terminal.
- `Window`, `Terminal`, `DropdownMenu`, `DescriptionList`, `List` e `Heading` usados pela API, com a janela ativa acesa ao ganhar foco. O nome em fósforo sobre o desktop é a imagem que fica.

## 5. Capturas abertas

`.impeccable/review/`: home-1440, home-768, home-390, home-featured-1440, home-end-1440, projects-1440, projects-390, onofre-1440, onofre-whatidid-1440, about-1440, cheesecake-1440, project-frogui-1440. `design/rounds/v3/`: start-menu-1440, terminal-1440. Próprias (`/tmp/claude-1000/s/451353419862/scratchpad/frogshots3/`): home1280, home320, about1280, work1280, onofre320, crop-overlap, crop-viewer-edge, tab-icon, tab-14, tab-task, term-error, hover-file, transition-260, about-flat. Total: 28.

VEREDITO: refazer antes de mostrar
