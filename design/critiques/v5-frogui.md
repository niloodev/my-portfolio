# v5 contra o frog-ui: revisão com a rubrica do design-critic

Rodada única da skill `design-review` do frog-ui (`frog-ui/.claude/skills/design-review/SKILL.md`), com a rubrica de `frog-ui/.claude/agents/design-critic.md` (10 eixos, régua média 9 e nenhum eixo abaixo de 8), Nielsen e carga cognitiva de `impeccable/reference/critique-rubric.md`. Fontes: `frog-ui/HANDBOOK.md`, `frog-ui/docs/DESIGN.md`, o `DESIGN.md` do portfólio (seção "Hierarquia e janelas (v4/v5)") e `design/NAV-STUDY.md`. Decisões do Ezequiel tratadas como aprovadas e fora de julgamento: piso de leitura 0,88, frog-ui em destaque só em Projects, no celular uma janela por vez com o seletor das janelas da tela, e o passo de tela fica.

Nada foi corrigido: o pedido era só o relatório. Nenhum outro arquivo mudou. Os consertos com "testado" foram aplicados só na memória do navegador (CSS injetado ou `app.js` servido pelo Playwright), sem tocar no protótipo.

As capturas de `.impeccable/review/` são de 12:50 e o `app.js` mudou às 12:52; por isso medi de novo no servidor no ar: 10 páginas em 1440 x 900, 1366 x 768, 1280 x 800, 1280 x 720 e 1024 x 768, tela por tela (190 telas).

**Em 3 segundos (1280 x 800):** "dev sênior que faz agentes de IA e MCP, com um computador próprio": nome em fósforo, o case de MCP na janela ao lado, terminal com os cases, menu no topo e telas embaixo. Ficou mais trabalho e menos vitrine. O que estraga: em larguras de 1024 a 1180 a quarta janela de projetos some por baixo da barra de tarefas, e na home em 1440 metade esquerda de baixo fica vazia.

## 1. Notas

| Eixo | Nota | Por quê |
|---|---|---|
| Impacto | 9 | O hero agora abre com o trabalho (MCP e Onofre) e as janelas de verdade seguram a imagem. Puxa para baixo só a Lycaria branca, que é imagem do produto |
| Hierarquia | 9 | Página no topo, tela embaixo, janela da frente com borda acesa; a home marcada no `NILOO`, o contato é a janela da frente da tela dele, um primário por tela |
| Densidade e ritmo | 8 | Linha de topo única. Mas o hero da home deixa 735 x 390 px vazios embaixo à esquerda em 1440, a abertura de projeto repete o quadrante vazio que a v4 tirou dos cases, e cinco telas usam metade da altura ou menos |
| Tipografia | 9 | Corpo nunca abaixo de 12,3 px (piso 0,88 cumprido em todas as 190 telas); títulos curtos em Silkscreen. Restam metadados a 10,6 px e alguns títulos cortados em janela estreita |
| Cor e luz | 9 | Ícones em `text-body`, verde só no nome, na janela da frente, na aba atual e no primário; magenta testado sem quebra |
| Material | 9 | Menu, barra e janelas da mesma família; PT virou botão fantasma. O que destoa é janela com a borda de baixo engolida pela barra (B1) |
| Usabilidade | 8 | Navegação clara no desktop e no celular; mas em 1024 a 1180 e em telas baixas há janela passando por baixo da barra de tarefas, com conteúdo fora de alcance |
| Movimento | 9 | Troca com a última janela acesa ~0,57 s depois da saída (roda) e abertura dentro de 0,8 s; voltar logo não religa; nada pisca de brilho cheio |
| Conteúdo | 9 | Textos específicos, com números; erro do terminal diz o próximo passo. Fica o case com dois nomes (menu e "próximo case" dizem uma coisa, o H1 outra) |
| Consistência | 9 | Nenhuma classe interna `.frog-*` no CSS, só ícones do pacote, mesmo molde em todos os cases |

**Média 8,8.** Abaixo da régua por 0,2 (nenhum eixo abaixo de 8, cumprido). Com B1, I1 e I2 corrigidos, Usabilidade e Densidade vão a 9 e a média a 9,0.

**Nielsen (0 a 4):** status 4, mundo real 3, controle 4, consistência 3, prevenção 3, reconhecimento 4, flexibilidade 4, estética 3, erros 3, ajuda 3. **Total 34/40** (v4: 31).

**Carga cognitiva:** 2 itens falham (poucas escolhas e controles repetidos) = moderada, como na v4. Home em 1280: 5 ícones, 3 itens de menu, PT, 5 abas, 2 setas, 2 botões, o campo de e-mail, 1 link e 9 botões de janela. É o preço aceito da metáfora; nada a cortar sem mexer em decisão.

**Pessoas:**
- **Quem decide em três minutos (tech lead, notebook 1366 x 768):** abre About e lê a 12,6 px, com os "Quick facts" numa janela de propriedades; avança para "How I got here", que rola com esmaecido, mas a borda de baixo da janela fica 25 px por baixo da barra de tarefas e o fim do esmaecido some (B1). Volta à home, clica `contact.txt` e cai em "Stack · Let's talk" com o foco em "Let's talk" e "Email me" como primário: resolvido.
- **Quem usa com o polegar (390):** o botão do menu diz a página ("Home"), embaixo a tela atual abre o menu das telas, e o seletor mostra as janelas da tela. As setas têm 30 px visíveis, mas o pacote dá 44 px de toque (`pointer: coarse`), medido. Onde trava: em Projects cada imagem fica atrás de uma aba de arquivo, uma por vez (decisão aceita).

## 2. O que mudou desde a v4

| v4 | Situação na v5 | Evidência |
|---|---|---|
| B1 texto encolhe até 10 px | **Corrigido.** Piso 0,88 e a segunda passada saiu; "Quick facts" na lateral; o que sobra rola com esmaecido. **Novo defeito no caminho:** a janela que rola passa 25 px da barra (B1 abaixo) | Menor corpo medido: 12,3 px em 190 telas |
| B2 CRT repete e passa do teto | **Corrigido pela decisão da v5** ("voltar logo não religa"): sai em 160 ms, entra em 320 ms, atraso até 165 ms; regra com `.frog-reveal` removida. Voltar depois de um tempo religa, como a decisão diz | `motion/stage-wheel`: saída 2506 ms, última janela acesa 3073 ms |
| I1 linha de topo pula | **Corrigido** (`align-content: start`) | Todas as telas começam em 56 px |
| I2 contato "Stack +1" | **Corrigido:** rótulo "Stack · Let's talk", janela da frente é o contato, "Email me" primário | `home-end-1440`, `home-end-390` |
| I3 celular em três camadas | **Corrigido dentro da decisão:** menu com o nome da página, menu das telas na barra, seletor das janelas com 44 px | `phone-screens-menu`, `phone-pages-menu` |
| I4 cinco ícones acesos | **Corrigido** | `home-1440` |
| I5 títulos em Silkscreen com frase | **Parcial:** `what-i-did/01.md`, `photo.webp`, slug em até três palavras. **Fica:** corte em janela estreita (`EDUCATION-AND…` em 1440, `CARTACAPITAL-VIDA-SI…`, `PHOTO…` em 1280 x 720) | `about-end-1440`, `okn-1440`, `about-top-1280x720` |
| I6 banner do frog-ui cortado | **Corrigido** (`aspect-ratio: 1600 / 560`) | `projects-1440` |
| I7 ação principal em projeto é link | **Corrigido** ("Docs and showcase" primário) | `project-frogui-1440` |
| I8 quadrante vazio na abertura de case | **Corrigido nos cases** ("The problem" desce sob o texto). **Volta** na abertura de projeto e no hero da home (I1, I2 abaixo) | `onofre-1440` |
| D1 home sem "você está aqui" | **Corrigido** | `.brand[aria-current="page"]` |
| D2 "+1" sem dizer o quê | **Corrigido** (rótulo junta as seções, `title` com todas) | |
| D3 glifos Unicode | **Corrigido** | `ChevronDownIcon`, `UndoIcon` |
| D4 janela maximizada com poço | **Corrigido no código** (não fotografei maximizada) | `index.html:101-102` |
| D5 erro do terminal sem próximo passo | **Corrigido** ("Try ls work or ls projects.") | `app.js:457` |
| D6 três nomes por case | **Não corrigido** (D1 abaixo) | |
| D7 PT como terceira forma | **Corrigido** (fantasma; o menu do celular não repete o idioma) | |
| D8 H1 do case em cinco linhas em 320 | **Corrigido** (`pixel-md` até 700 px) | `onofre-390`: três linhas |
| D9 viúvas | **Parcial:** propriedades com `text-wrap: pretty`; parágrafo ainda deixa "ceremony." sozinho em 390 | detector |
| D10 `100vh` | **Corrigido** (`100dvh` com reserva) | |
| D11 `Avatar` sem uso | **Corrigido** | |
| D12 Lycaria branca e sapo no banner | **Parcial:** o banner saiu do hero (decisão); a Lycaria continua estourando. Gosto, é do produto | `projects-1440` |

Resumo: 17 corrigidos, 4 parciais, 1 não corrigido.

## 3. Achados

### Bloqueia

**B1. Janelas passam por baixo da barra de tarefas.** Duas causas, medidas com a borda de baixo da janela contra o topo da barra:

| Onde | Quanto passa | Causa |
|---|---|---|
| Home, "Open source", 1024 x 768 | 243 px | `.desk--showcase` vira duas colunas até 1180 px e a terceira coluna desce para baixo da abertura |
| `/projects`, 1024 x 768 / 1100 x 800 / 1180 x 800 | 152 / 150 / 162 px | o mesmo |
| Home, "Featured work", 1280 x 720; About, "How I got here", 1366 x 768; About, "What people say", 1280 x 720 | 22 a 25 px | `fitDesk` dá `max-height` ao `.win__body`, que é `content-box`: o padding de 2 x `space-5` soma por fora |

No primeiro caso a janela da Lycaria (e a legenda com o link) fica fora de alcance, sem pista, numa largura em que as janelas são "de verdade" (≥ 1024 px). No segundo, some a borda de baixo e o fim do esmaecido, então a janela parece cortada e não "rola" (`home-fw-1280x720`).

Correção (testada: nada passa da barra em 1024 x 768, 1100 x 800, 1180 x 800, 1280 x 720 e 1366 x 768; a vitrine fica em 0,95 a 1,0 de escala; as janelas que rolam terminam 17 a 20 px acima da barra):
```css
/* na regra existente */
.win__body { overflow: auto; overscroll-behavior: auto; padding: var(--frog-space-5); box-sizing: border-box; }

/* trocar o bloco @media (max-width: 1180px) por estes dois */
@media (max-width: 1180px) { .clock__city { display: none; } }
@media (max-width: 1023px) {
  .desk--showcase { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .desk--showcase > .col--lead { grid-column: 1; grid-row: 1; }
  .desk--showcase > .col:nth-child(2) { grid-column: 2; grid-row: 1 / span 2; }
  .desk--showcase > .col:nth-child(3) { grid-column: 1; grid-row: 2; --i: 0; }
  .desk--showcase .viewer__img--frame { aspect-ratio: 5 / 2; }
}
```
A última linha resolve o tablet: em 768 x 1024 a Lycaria hoje passa 23 px; com ela, fica 24 px acima. Resta um caso raro: 1000 x 700 (abaixo de 1024 e baixo) continua passando em `/projects`.

### Importante

**I1. Hero da home com o canto de baixo à esquerda vazio.** Em 1440 x 900, `whoami.txt` acaba em 462 px e a mesa vai até 850: ~735 x 390 px de grade vazia, enquanto a coluna da direita empilha "featured/" e o terminal (`home-1440`). E "featured/" mostra só 2 cases, ou 1 abaixo de 860 px de altura, quando a decisão pede "os cases em destaque (IA e MCP primeiro)". Em telas altas, o terminal sob o `whoami` e três cases ao lado fecham as duas colunas na mesma altura (`t-home-1440x900`, `t-home-768x1024`). Nas baixas, isso faria o `whoami` rolar, então fica como está.
```js
// HeroDesk, logo depois de `const shell = home || index === "work";`
const tall = home && innerHeight >= 860;
// no bloco da home
const room = tall ? 3 : 1;
// trocar a linha do `if (shell) { side.push(...) }` e as duas seguintes por:
const main = [lead];
let mainW = weight(body);
if (shell) {
  const term = html`<${Shell} key="shell" id="shell" content=${content} page=${page} ui=${ui} order=${2} seed=${seed} className=${home ? "win--shell" : ""} />`;
  if (tall) main.push(term); else { side.push(term); sideW += 700; }
}
// no return
className=${"desk desk--cols desk--hero" + (home ? " desk--home" : "") + (tall ? " desk--home-tall" : "")}
```
```css
/* depois da linha de .desk--home .win--who .win__body */
.desk--home-tall .win--shell { margin-left: var(--frog-space-8); }
.desk--home-tall .win--who .win__body { padding-right: var(--frog-space-5); }
```
Testado: 1440 x 900 em 0,98 com as colunas acabando a 65 e 32 px da barra; 1536 x 864 em 0,98; 1920 x 1080 em 1,0; 768 x 1024 em 0,88 sem rolagem.

**I2. Abertura de projeto com a coluna da imagem curta.** Em `/projects/frog-ui` (1440), a coluna da esquerda leva o texto e "Why it exists" até 710 px; a da direita só a imagem, até 333 (`project-frogui-1440`). Causa: a imagem pesa 700 em `sideW`, como se fosse alta, mas o banner tem 2,86:1. Com peso 400, "Why it exists" vai para o lado da imagem e a tela fica no molde dos cases (texto; visualizador e seção):
```js
if (img) { side.push(html`<${Viewer} key="img" id="img" src=${img.src} fit=${img.fit} name=${`${fileName(page.slug)}.png`} order=${1} />`); sideW += 400; }
```
Testado em frog-ui e magista-rpg (`t-frogui-1440x900`): as colunas acabam em 444 e 661 px, no lugar de 710 e 333.

**I3. Telas com metade da altura ou menos.** Medido (altura usada pela janela mais baixa): home "What people say" 56% e "Stack · Let's talk" 48% em 1440 x 900; OKN "Olhar Digital" 50%; About "How I work" 49% e "Beyond work · Contact" 40% em 1280 x 800. É o custo do alinhamento ao topo e de um gesto por tela, os dois aprovados, e numa área de trabalho janela curta é natural; por isso não bloqueia. Testei juntar qualquer tela leve à vizinha (não só a de uma seção), e o resultado é misto: "Beyond work · Contact" entra na tela de "Education and languages" (About cai de 7 para 6 telas em 1280 x 800), mas a janela Stack dessa tela passa a rolar. Se o Ezequiel preferir menos telas a nenhuma rolagem:
```js
// buildScreens, passo que junta telas curtas
if (sc.w >= LONELY * f || sc.solo) continue;
const ok = (n) => n && !n.hero && n.secs.length + sc.secs.length <= 4 && n.secs.every((x) => x.kind === "doc" || x.kind === "folder") && n.w + sc.w <= JOIN_MAX * f;
```
**Decisão do Ezequiel.**

### Detalhe

| # | Onde | Problema | Correção |
|---|---|---|---|
| D1 | Menu Work, `next.md`, "featured/" | O case tem dois nomes: o menu e o botão "Next case" usam o título de SEO ("Flutter add-to-app in a payments app"), a lista e o H1 usam outro ("Modernizing a payments app and its back office"). Visto na mesma visita, parece outro case. É conteúdo | Em `listing`, `short: plain(p.h1)`; ou um campo `menu` no career-kb usado pelos três |
| D2 | Títulos de janela | Reticências em Silkscreen em janela estreita: `EDUCATION-AND…` (About, 1440), `CARTACAPITAL-VIDA-SI…` (OKN, 1440), `PHOTO…` (About, 1280 x 720), `MAGISTA-RPG…` (1024) | Foto: `.win--photo { width: min(100%, 320px, max(280px, 34vh)); }`. As outras são aceitáveis; se incomodar, encurtar o slug da seção no career-kb |
| D3 | About, abertura em 1440 e 1280 | A foto fica numa coluna estreita e as propriedades largas embaixo: ~650 x 380 px vazios em cima à direita, e rótulo e valor a 225 px um do outro | `@media (min-width: 701px) { .desk--hero .col:has(> .win--photo) { display: grid; grid-template-columns: auto minmax(0, 1fr); align-content: start; } .desk--hero .col:has(> .win--photo) > .win:not(.win--photo, .win--props) { grid-column: 1 / -1; } }` (foto e propriedades lado a lado; não testei) |
| D4 | Home, "featured/" | `h1` seguido de `h3`, sem `h2` (detector `skipped-heading`) | Antes da lista: `<h2 className="sr-only">${fw.title}</h2>` |
| D5 | Home, "featured/", 1280 x 800 | Título do case com "agent" sozinho na segunda linha (detector `unbalanced-heading`) | `.file__title { text-wrap: balance; }` |
| D6 | About, 390 | "ceremony." sozinho na última linha (detector `straggler`) | `.p { text-wrap: pretty; }` |
| D7 | "What I did", 1440 e 390 | O documento tem `min-height: min(56vh, 560px)`: a parte 1 do Onofre tem quatro linhas e ~280 px de poço vazio acima do paginador | `.desk--parts .col--doc .win { min-height: min(40vh, 400px); }` (o paginador continua sem pular entre partes curtas) |
| D8 | Metadados | `text-xs` no piso 0,88 dá 10,6 px (linha "Cheesecake Labs · 2026 · …" e os rótulos das propriedades), em `text-dim` | Dentro do piso aprovado; se incomodar, `.file__meta { font-size: var(--frog-text-sm); }` |
| D9 | Barra de menu | `className="lang"` no PT sem regra nenhuma | Remover a classe |
| D10 | Imagens | Lycaria com a metade branca estourando, a área mais clara do site | Recorte escuro da Lycaria. Gosto, é do produto |

## 4. O que o detector achou

`scan.mjs` com o Node 24 do nvm (no Node 20 padrão falha por `globSync`), sobre `/`, `?p=/work/onofre-ai-sales-agent`, `?p=/projects`, `?p=/about` e `?p=/projects/frog-ui`, em 1280 x 800 e 390 x 844. Os achados de `src/` e `showcase/src/` são do próprio frog-ui e ficaram de fora.

| Regra | Onde | Leitura |
|---|---|---|
| `content-hidden-at-rest` (erro) | About, 1280 e 390: ~81% do texto com `visibility: hidden` | O mesmo da v4: é o palco, só a tela atual aparece. Para o site em Next, todo o texto no HTML do servidor; decidir com o Ezequiel se as telas ocultas viram `inert` |
| `kicker-above-heading` | Título da janela sobre H1 e H2, em todas as páginas | Falso positivo: é a barra de título. Exceção de identidade ainda pendente do Ezequiel |
| `gpt-thin-border-wide-shadow` | Home, Projects, About em 1280 | Vem do `Window` do pacote (`shadow-lg`). Se for consertar, é no pacote |
| `skipped-heading` (novo) | Home | D4 |
| `unbalanced-heading` (novo) | Home, 1280 | D5 |
| `straggler` | About, 390 | D6 |

## 5. Os três maiores ganhos

1. **Nada por baixo da barra** (B1): uma linha de `box-sizing` e mudar o ponto em que a vitrine vira duas colunas. Testado em sete tamanhos.
2. **O hero cheio de trabalho** (I1): terminal sob o `whoami` e três cases na lateral em telas altas; a primeira tela deixa de ter um buraco e mostra IA, MCP e Flutter de uma vez.
3. **Projetos no molde dos cases** (I2): um número (`700` para `400`) e a abertura do frog-ui fecha as duas colunas.

## 6. Preservar

- A hierarquia nova: página no topo, telas embaixo, janela da frente com borda acesa e o contato como janela da frente da tela dele; e o celular com menu da página, menu das telas e seletor de janelas.
- Cor só por token, `Window` com `titlebarProps={{ flush: true, dots: false }}`, `DropdownMenu`, `Breadcrumb`, `Terminal`, `CopyField` e `DescriptionList` usados pela API, sem classe interna.

## 7. Capturas abertas

`.impeccable/review/` (26): home-1280, home-1440, home-768, home-390, home-featured-1440, home-featured-390, home-open-source-1440, home-open-source-768, home-reviews-1440, home-end-1440, home-end-390, onofre-1440, onofre-768, onofre-390, onofre-whatidid-1440, onofre-whatidid-768, onofre-whatidid-390, onofre-result-1440, okn-1440, work-1440, about-1280, about-1440, about-end-1440, projects-1440, projects-390, project-frogui-1440.

Próprias, em `/tmp/claude-1000/s/451353419862/scratchpad/v5shots/` (14): term-1440, home-os-1024, projects-1024, home-fw-1280x720, about-top-1280x720, phone-screens-menu, phone-pages-menu, projects-390-shot, about-390-photo, home-magenta-1280, fix-opensource-1024, t-home-1440x900, t-home-768x1024, t-frogui-1440x900. Total: 40. Medições: escala, corpo, metadados, altura usada, janelas que rolam e títulos em 190 telas (5 tamanhos x 10 páginas), alvos de toque com `pointer: coarse` em 390, e os relatórios de `.impeccable/review/motion` (stage-wheel, stage-keys, stage-hash).

Não rodei o `impeccable-motion-reviewer` nem o roteiro `polish`: o movimento foi julgado pelos eventos de animação gravados em `motion/*/report.json` e pelo código.

VEREDITO: refazer antes de mostrar
