# Handoff: do protótipo para o Next (etapa 3)

> Protótipo congelado em 2026-12-15 (v7). O Ezequiel aprovou o resultado ("ficou massa"). Este documento diz o que a implementação no `my-portfolio` precisa fazer para o site ficar igual ao protótipo **e** cumprir o contrato de copy e SEO da etapa 1.
> ⚠️ `AGENTS.md`: o Next do repo (16.5.x) tem mudanças que quebram APIs. **Ler `node_modules/next/dist/docs/` antes de escrever código.**

## 1. Fontes de verdade
| O quê | Onde | Regra |
|---|---|---|
| Texto (EN e PT) e metadados | `career-kb/canais/portfolio/copy/**` | Palavra por palavra; linhas `> 🛠` não vão para a página |
| SEO, rotas, JSON-LD, descoberta | `career-kb/canais/portfolio/handoff-etapa2.md` (§1 a §7) | Vale integralmente; este documento só acrescenta o que o layout exige |
| Mundo visual | `frog-ui` 0.4.x (`@niloodev/frog-ui`) | Só tokens `--frog-*`, nunca classes internas `.frog-*` |
| Sistema do site | `DESIGN.md` (raiz) | Hierarquia, janelas, mesas, visuais, movimento, celular |
| Palco e movimento | `design/STAGE.md` (seção "Tempos medidos (v6)" e a nota v7 da roda) | Tempos e regras de troca de tela |
| Navegação | `design/NAV-STUDY.md` | Decisões do Ezequiel por rodada |
| Visuais | `design/VISUALS-STUDY.md` + `design/prototype/visuals.js` | Só números do copy, cada um com `source` |
| Referência executável | `design/prototype/` (`index.html`, `app.js`, `visuals.js`) | O comportamento a reproduzir |

**Visuais no copy:** os rótulos de `visuals.js` (EN e PT) devem ir para o career-kb, num bloco estruturado no frontmatter de cada case/projeto (`visuals:`), para o texto continuar com uma fonte só. O `build-content` (ou o loader do Next) lê esse bloco.

## 2. Arquitetura no Next
> Plano escrito antes da etapa 3. O que foi construído (e onde difere deste plano, como o palco por `@media (scripting: enabled)` em vez de uma classe no `<html>` e os blocos de conteúdo renderizados dentro da árvore cliente) está na §10.

- **Rotas:** segmento de idioma (`/` e `/pt`), `/about`, `/work`, `/work/[slug]`, `/projects`, `/projects/[slug]`; tudo SSG (`generateStaticParams`), `<html lang>` no servidor (handoff-etapa2 §2).
- **Documento primeiro, área de trabalho depois (progressive enhancement).** O servidor renderiza cada tela como uma `<section id="<id da seção do copy>">` em fluxo normal, com todo o texto, todas as decisões das pastas (não só a aberta), todos os visuais e o `next.md`. Sem JS, é um documento legível e indexável (requisito da etapa 1). O componente cliente `Desktop` hidrata e liga o palco (classe no `<html>`), e só então as telas inativas ficam `visibility: hidden` e as decisões fechadas ficam `inert`.
- **Componentes cliente** (só o que precisa de estado): `Desktop` (palco + `useStage`), `Screen` (gerenciador de janelas por tela + `fitDesk`), `Win`, `Shell` (terminal), `MenuBar` (menus abertos), `TaskBar`, `PartsDesk` (pasta + documento). O resto é servidor: `Blocks`, `Report`, `Flow`, `Split`, `Meters`, a lista de arquivos.
- **Agrupamento de telas** (`buildScreens`) depende do tamanho da janela (`deskFactor`): no servidor, renderizar a ordem das seções; o agrupamento em mesas acontece no cliente. O hash de cada tela é o id da primeira seção dela (e `screenOfHash` aceita o id de qualquer seção da tela).
- **Sai do site atual:** a cena 3D (`components/effects/Experience.tsx`, `Frog.tsx`, `BackgroundFX.tsx`, `sceneState.ts`) e a dependência `three`; `lib/content.ts` dá lugar ao loader do copy; os componentes antigos (`Hero`, `WorkSection`, cards) são substituídos. O passo do palco do `Experience.tsx` vive agora no `useStage` (com as mudanças da v7: a roda troca a tela por conta própria).

## 3. Mapa de componentes
| No protótipo | No Next | frog-ui usado |
|---|---|---|
| `MenuBar` | `components/desktop/MenuBar.tsx` | `Logo` (mark `TerminalIcon`), `DropdownMenu`, `Button` ghost, `ClockIcon` |
| `TaskBar` | `components/desktop/TaskBar.tsx` | `Breadcrumb`, `IconButton`, `Button`, `DropdownMenu` (celular, `side="top"`) |
| `DesktopIcons` | `components/desktop/DesktopIcons.tsx` | `FolderIcon`, `UserIcon`, `ExternalLinkIcon`, `InboxIcon` |
| `Win` | `components/desktop/Win.tsx` | `Reveal` (crt), `Window` (`titlebarProps={{ dots: false, flush: true }}`), `IconButton` + `MinusIcon`/`SquareIcon`/`XIcon` |
| `Shell` | `components/desktop/Shell.tsx` | `Terminal` |
| `Blocks`, `Entry`, `Quote`, `Actions` | `components/content/*` | `DescriptionList`, `List`, `Link`, `Button`, `CopyField`, `Heading`, `FileIcon` |
| `PartsDesk` | `components/desktop/PartsDesk.tsx` | `Button` (paginador), `ChevronLeftIcon`/`ChevronRightIcon` |
| `Flow` | `components/visuals/Flow.tsx` (próprio) | `UserIcon`, `ChevronRightIcon` |
| `Report`, `Split` | `components/visuals/*` (próprios) | só tokens |
| `Meters`, `Bars`, `Trajectory` | `components/visuals/*` | `ProgressBar`, `BarChart`, `Timeline`/`TimelineItem` |
| Fundo | `app/(site)/layout.tsx` | `GridBackground`, `Scanlines` |

`Flow`, `Report` e a barra segmentada são candidatos a componentes do frog-ui, mas isso é **outra demanda** (decisão do Ezequiel, 2026-12-15).

## 4. Comportamentos que não podem se perder
- **Hierarquia:** barra de menu = páginas; barra de baixo = telas desta página (rótulos curtos, "(1/2)" preservado, sem palavra vazia no fim, seções com o mesmo começo nomeadas pelo que vem depois dos dois pontos); ícones só na home; terminal como atalho (`help`, `whoami` imprime, `ls`, `open`, `contact`, `pt`/`en`).
- **Janelas:** frente no clique e no foco de algo focável (não no título com `tabIndex=-1`); arrastar só com ponteiro fino ≥ 1024 px; `_` e `□` se excluem; janelas de imagem sem `□`; `×` vai para a prateleira e o foco vai para o botão de reabrir; Esc restaura a maximizada; tudo volta ao lugar 240 ms depois de a tela apagar.
- **Mesas:** colunas pelo peso; no máximo 4 janelas (visual conta, `Related` não, porque mora no `next.md`); a última tela de um case nunca fica só com o `next.md` (a última seção desce junto); pasta longa vira duas telas em mesa pequena; caber primeiro pela escala (piso 0,88, busca binária), depois achatar a cascata e o espaçamento, por último rolar a janela longa com esmaecido; medir pela base das janelas (`offsetTop + offsetHeight`), nunca pelo `scrollHeight` da coluna.
- **Visuais:** um visual por janela com nome de arquivo; o visual de uma decisão (`part`) só aparece com ela aberta, e a pasta mostra o nome do arquivo ao lado da decisão.
- **Movimento:** STAGE.md, seção v6 e a nota v7. Em resumo: a roda troca a tela sozinha (um gesto = uma tela, pausa de 220 ms encerra); hold de 60 ms só para rolagem nativa; saída 160 ms (ou corte se a tela ainda liga); entrada 320 ms (560 ms só na abertura); entrada de 120 ms só de opacidade depois de paginação rápida; aba e hash só no ponto confirmado; reduzido = cortes secos.
- **Celular (≤ 700 px):** uma janela por vez, abas presas à janela, menu de telas embaixo; abaixo de 1024 px o menu de telas substitui as abas.

## 5. Acessibilidade e SEO que o layout afeta
- Um `h1` por página (o do hero); títulos de seção `h2`; decisões `h3`; os títulos das janelas são rótulos (Silkscreen), **não** headings.
- Tudo no HTML do servidor, inclusive as decisões fechadas e o `next.md` (handoff-etapa2 §2). O detector do frog-ui acusa `content-hidden-at-rest` com JS ligado: aceito, porque o HTML sem JS mostra tudo e as telas são alcançáveis por teclado, abas e menu.
- Âncoras = ids das seções do copy sem acento (`#o-que-dizem`, `#formacao-e-idiomas`), batendo com os links do copy.
- O botão EN/PT é link para a página espelhada **na mesma tela** (`#` da seção na mesma posição).
- Contraste: texto sempre em tokens de texto; o número sobre a barra segmentada usa `--frog-accent-on` (conferir contraste nos passos mais claros).

## 6. Verificação
- **Copy e SEO:** o check do handoff-etapa2 §6 (HTML sem JS de cada uma das 36 URLs contra o copy, metadados, JSON-LD, robots, sitemap, `llms.txt`).
- **Layout:** portar `design/prototype/capture.mjs` (matriz de capturas) e o check de transbordo usado nas rodadas (nenhuma janela rola em 1440×900 e 1366×768; nada passa por baixo da barra de tarefas).
- **Movimento:** portar `design/prototype/capture-motion.mjs`; a próxima revisão pede captura densa (16 a 33 ms) e metadado no mesmo rAF do screenshot.
- **Rodadas de crítica:** impeccable, movimento e revisor de portfólio às cegas (a régua do frog-ui saiu das rodadas por decisão do Ezequiel).

## 7. Onde o protótipo parou (notas da v7)
| Crítico | Nota | Meta |
|---|---|---|
| impeccable | 32/40 (80%), específico | ≥ 80%: **batida** |
| movimento | correções aplicadas; pede recaptura densa | sem correção material |
| portfólio (às cegas) | 7,8/10 (conteúdo 8,5, conceito 8,5, SO 7,5, celular 6,0) | ≥ 9 |

## 8. Itens abertos
**Sem conteúdo novo (para a etapa 3 ou uma rodada de celular):**
- Celular: `featured/` e o e-mail atrás de abas; cerca de 2 gestos por tela no toque; aba do visual cortada na faixa; eixo do `BarChart` em 390 px; 7 px de rolagem no hero.
- Telas ainda ralas em 1440: About "What I do now" e "How I work", bootstrap "Technical decisions", a última tela "Stack" de Alelo, Nextpress, vee e magista; vazio interno do documento do paginador.
- `numbers.csv` repete números do `result.md` ao lado (o impeccable aprovou a forma; o revisor de portfólio pede cortar a repetição): decidir na etapa 3.
- PT: título `featured/` (traduzir para `destaques/`) e aba "Trabalhos" × menu "Cases".
- PageSpeed 98 em 20 segmentos lê como ~95 (mais segmentos ou barra contínua).
- Ligar a página do bootstrap a partir do About ("AI with a person in control") e da home: mudança de copy, precisa do OK do Ezequiel.

**Precisa de conteúdo do Ezequiel:**
- LinkedIn (hoje desativado e bloqueado no copy) e CV em PDF.
- Prints ou GIF de produto (Onofre no Slack, rascunho criado pelo agente no Payload), anonimizados e autorizados.
- Um trecho de código real (por exemplo, o portão de aprovação) e artefatos do bootstrap (um `AGENTS.md`, um relatório de revisor, o hook que bloqueia).
- Números de antes e depois para OKN (infraestrutura) e Bauducco.
- Uma linha de disponibilidade no "Let's talk".

**Outras demandas:** levar `Flow`, `Report` e a barra segmentada para o frog-ui; foto mais neutra no About (opcional).

## 9. Arquivos do protótipo
- `design/prototype/index.html` (CSS), `app.js` (React 19 + htm, sem build), `visuals.js` (dados dos visuais), `content.json` (gerado por `build-content.mjs` a partir do career-kb), `assets/` (foto e imagens dos projetos), `capture.mjs`, `capture-motion.mjs`.
- Rodadas: `design/rounds/v1` a `v7` (capturas; código da v3 e da v5 em `src/`), críticas em `design/critiques/`.
- Servir localmente: `python3 -m http.server 4321` dentro de `design/prototype/` e abrir `http://localhost:4321/` (rotas por `?p=/work/<slug>`).

## 10. Etapa 3 (implementação no Next): o que foi feito
Branch `next-v2`, 2026-12-15. Relatórios das revisões em `design/reviews/next-*.md`.

**Como ficou:**
- **Rotas:** duas root layouts (`app/(en)` e `app/(pt)/pt`), cada uma com o próprio `<html lang>` vindo do servidor. Todas as 36 páginas são SSG.
- **Fonte do copy:**
  - o copy vem do career-kb (privado) e é gerado em `content/content.json` por `scripts/build-content.mjs`, sem as notas `> 🛠`;
  - os rótulos dos visuais e os textos de interface vieram para o career-kb em `copy/_data/*.json` (grupo 4);
  - os cases e projetos ganharam `published:` no frontmatter.
- **Área de trabalho:**
  - são componentes cliente renderizados no servidor na mesa de 1440×900, com todo o texto no HTML;
  - no cliente, as mesas se reagrupam para o viewport real;
  - sem JS, `@media (scripting: none)` transforma a mesma página em documento.
- **Paridade com o protótipo:** `lib/desk/screens.ts` é o port de `buildScreens`, `packColumns`, `shortTitle` e `shortName`. Um teste carrega as funções de `design/prototype/app.js` e compara as 36 páginas em 8 tamanhos de mesa.
- **SEO:**
  - metadados, canonical e hreflang próprios por idioma;
  - JSON-LD (Person, WebSite, WebPage, ProfilePage, CollectionPage, Article, ItemPage, SoftwareSourceCode, SoftwareApplication, BreadcrumbList);
  - sitemap com alternates, e `robots.txt` com Content-Signal;
  - `llms.txt`, 36 imagens OG e um espelho Markdown de cada página (`/about.md`, `/index.md`, com noindex e canonical).

**Diferenças em relação ao protótipo** (pedidas ou correções):
- janela "Quick facts" no About, para a palavra do copy aparecer;
- `destaques/` no PT;
- rótulo da tabela do gráfico traduzido (a prop estava errada no protótipo);
- abas da barra de tarefas como `<a href="#secao">`;
- e-mail com rótulo acessível;
- "(abre em nova aba)" no PT;
- a janela `lead` já vem na frente no HTML do servidor, para o celular antes da hidratação;
- a roda rola qualquer caixa rolável antes de trocar de tela (o terminal, por exemplo);
- o hash é resolvido de novo quando as mesas se reagrupam;
- cada tela é memorizada: só as duas envolvidas na troca rendem de novo, com a mesma latência do protótipo.

**Verificação:**
- `npm run check:seo` (36 páginas e 36 espelhos);
- `npm test` (27);
- `npm run test:e2e` (21);
- `scripts/parity.mjs`: 1440, 1366, 1280, 1100, 1024, 768 e 390, iguais fora as diferenças pedidas;
- `scripts/motion-parity.mjs`: as mesmas animações e durações, e as mesmas trocas de tela;
- `scripts/perf.mjs`: LCP de cerca de 1,7 s com CPU 4× e rede de celular, CLS ≤ 0,06, TBT ≤ 130 ms.

**Antes ou no deploy (Ezequiel):**
- `published:` com a data real;
- redirect do apex e do `http` para o `https://www.niloo.dev` em um salto;
- o firewall da Vercel não pode bloquear agentes de IA;
- Search Console e Bing com o sitemap;
- Lighthouse e Agentic Browsing na URL pública;
- recheck das buscas em 2027-01-14.

**Abertos, mudanças de copy que dependem de OK:**
- as aberturas dos cases e projetos sem "Ezequiel Nilo (niloodev)";
- uma frase em primeira pessoa no `llms.txt`;
- valores em inglês no grafo PT;
- os itens de §8 que continuam valendo.
