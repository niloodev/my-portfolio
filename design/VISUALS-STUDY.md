# Estudo de visuais: gráficos, diagramas e fluxos nos cases (v6)

> Pedido do Ezequiel em 2026-12-15: "enriquecer os casos de work com gráficos, ideogramas, fluxo desenhado; estudar no site todo onde isso encaixa". Coincide com a crítica da v5 (metade de baixo vazia em Result, OKN, reviews, fim da home): os visuais ocupam esse espaço com prova, não com enfeite.

## Regras
1. **Só dado que já está no copy** (career-kb). Nada inventado, nada simulado, nenhuma regra de negócio de cliente além do que o copy já publica. Cada visual cita a frase de onde veio (`source` em `visuals.js`).
2. **A forma sai do trabalho do dado** (skill dataviz): número de destaque > bloco de número (`StatTile`), nunca gráfico de uma barra; razão contra um limite > medidor (`ProgressBar`); antes e depois do mesmo item > dois medidores na mesma escala; um todo em ≤ 6 partes > barra segmentada com legenda; comparar duas grandezas > barras (`BarChart` em linha, com tabela); sequência de passos > fluxo desenhado; trajetória > `Timeline`.
3. **Cor:** ênfase (destaque em `accent`, o resto em neutro) por padrão; séries só quando as partes são o assunto, com `--frog-series-*` em ordem fixa e legenda. Texto sempre em tokens de texto.
4. **Cada visual é uma janela** (é um "arquivo" da área de trabalho: `flow.svg`, `numbers.csv`, `budgets.csv`, `timeline.log`), entra na tela da seção que ele prova e ocupa o espaço vazio da mesa. Acessível: fluxo como lista ordenada, números como texto, barras com tabela.
5. **Fluxo desenhado:** o frog-ui não tem componente de diagrama; o protótipo usa um `Flow` próprio feito só com tokens (caixas com material de painel, conectores com ícones do pacote). O passo humano (aprovar, publicar) fica aceso: é a ideia que se repete nos melhores cases. Candidato a virar componente do frog-ui depois.

## Mapa por página
| Página | Tela | Visual | Forma | Fonte no copy |
|---|---|---|---|---|
| Onofre | What I did | Quem pode fazer o quê: Slack > modelo (7 leitura + 1 proposta) > proposta > **pessoa aprova** > worker executa | Fluxo | "The agent can only read and propose" |
| Onofre | What I did | Estados da proposta: proposed > approved > executing > done/failed | Fluxo (estados) | "Rules live in code and in the database" |
| Onofre | Result | 1 semana · ~840 testes · cobertura mínima 90% · ≤ 8 chamadas por turno · ~26 mil tokens em cache | Números + medidor | Result, "Tests that make one week believable", "My own agent loop" |
| Cheesecake | What I did | Agente do marketing > servidor MCP (38 ferramentas, sem apagar) > rascunho no Payload > **pessoa publica** > site | Fluxo | "An MCP server built for the marketing team" |
| Cheesecake | What I did | 38 ferramentas: 32 geradas + 6 escritas à mão | Barra segmentada | idem |
| Cheesecake | Result | Antes: 2 a 4 semanas por página · Agora: 2 artigos + 1 a 2 páginas por semana · 40 cases migrados, 80 URLs · ~790 testes · 54 blocos | Números | Result, "Migrated 40 case studies" |
| Veloe | What I did | Back office de ponta a ponta: tela Angular (Native Federation) > BFF Java/Spring > serviço hexagonal (um campo por 6 serviços) | Fluxo (camadas) | "Built the back office as micro-frontends" |
| Veloe | Result | 29 chamadas nativas em 8 repositórios > GraphQL · 2 telas nativas no Flutter · 42 eventos · ~200 commits em ~22 repos | Números | "Took the Flutter module's data off the native bridge" e intro |
| Alelo | What I did | Shell Single-SPA > cliente importável > MFE do Pede Pronto carrega depois (import dinâmico) | Fluxo | "Made the client exist before the store" |
| Alelo | Result | 7.000+ estabelecimentos · jul 2024 a fev 2025 | Números | The problem, intro |
| Bauducco | What I did | Hashtag (Instagram/Facebook) > painel de moderação > **equipe aprova** > telão | Fluxo | "From hashtag to screen" |
| Bauducco | Result | 328.503 visitantes · estande 600+ m² · 2 semanas | Números | The problem, Result |
| Nextpress | What I did | Editores no WordPress > Next.js gera estático > páginas rápidas | Fluxo | "Built the stack" |
| Nextpress | Result | 10+ projetos (5 meus) · ~5 estagiários treinados | Números + barra segmentada | Result |
| OKN | PageSpeed | PageSpeed 78 > 98 de 100 | Dois medidores na mesma escala | "PageSpeed from 78 to 98" |
| OKN | Abertura | ~14 milhões de pessoas por mês | Número | intro |
| frog-ui | Technical decisions | Orçamentos medidos: Button 0,7/1,5 KB · JS 57,3/60 KB · CSS 29,3/32 KB · 0 dependências | Lista de medidores | "Size budgets that fail the build" |
| frog-ui | By the numbers | 100 componentes: 41 átomos, 55 moléculas, 4 organismos · 447 stories · 412 testes | Barra segmentada + números | By the numbers |
| frog-ui | Technical decisions | Release: tag > CI confere versão e changelog > npm Trusted Publishing | Fluxo | "Releases only from a tag" |
| frog-devland | Technical decisions | Renderizador: wgpu 183 MB × tiny-skia 25,5 MB | Barras (com tabela) | "A CPU renderer by default" |
| frog-devland | By the numbers | RAM contra a meta de 200 MB: 25,5 MB parado, 40,6 MB com kanban e MCP · 36 ferramentas: 12 sistema + 24 kanban | Medidores + barra segmentada | By the numbers |
| vee | Technical decisions | Agente > chave + Host + sem Origin + só loopback > MCP em Rust > mesmos controllers TS > SQLite | Fluxo | "An MCP server with the smallest possible surface" |
| vee | By the numbers | 7 ferramentas, 0 apagam · 334 testes TS + 26 Rust · 5 versões | Números | By the numbers |
| magista-rpg | Technical decisions | Cliente diz o que rolar > **servidor rola** da ficha salva > suspense para todos > resultado revelado junto | Fluxo | "Dice rolls that can't be forged" |
| magista-rpg | By the numbers | 757 testes unitários + 111 ponta a ponta · 19 efeitos · WCAG 2.1 AA | Números | By the numbers |
| blocari-cms | Technical decisions | Uma variável `TYPE`: standalone (app + MongoDB) ou api (só front, API externa) | Fluxo (bifurcação) | "Two modes from one variable" |
| blocari-cms | By the numbers | 9 blocos · 395 testes · 2 modos | Números | By the numbers |
| bootstrap-architecture-atomic | By the numbers | 42 arquivos-modelo: 7 revisores, 4 skills, 2 hooks, 2 CI, 27 outros · 15 capítulos, ~4.300 linhas · 5 checklists | Barra segmentada + números | By the numbers |
| tadpole-kit (nome atual do anterior) | Abertura | `bootstrap.log`: trecho de uma sessão real da versão 1.0.0 num projeto de exemplo | Sessão | "A bootstrap starts with an interview and ends with the checks green" |
| tadpole-kit | The architecture it teaches | `explorer`: pastas e código reais do blocari-cms, com três pedidos que acendem os arquivos | Explorador | "a folder only imports from the ones below it" |
| tadpole-kit | How a stage closes | `stage.svg`: quem faz cada passo, em duas raias | Raias | "Every stage ends the same way" |
| tadpole-kit | What a project gets | `manifest.svg`: entrevista > tamanho e condições > manifest de 44 linhas > arquivos do projeto | Fluxo | "A manifest of 44 rows then decides" |
| tadpole-kit | Technical decisions | `context.svg`: o que o agente lê, do arquivo raiz ao código, com o teto de linhas | Escada | "Each doc has a ceiling" |
| tadpole-kit | When the kit changes | `upgrade.plan`: 31 arquivos, 1 merge, 3 refresh, 1 deleted, 26 keep | Plano | "A file whose template did not change stays as it is" |
| Lycaria | Technical decisions | Launcher Electron (login, lobby) > servidor Colyseus decide > cliente Unity só pede | Fluxo | "The server decides", "A launcher separate" |
| Lycaria | What it took | 3 tecnologias · 7 personagens (1 jogável) · 39 scripts C# · time de 4 | Números | What it took |
| About | How I got here | 2019 a 2021 · 2022 a 2024 · 2023 · 2024 até hoje · 2025 até hoje (os próprios títulos em negrito do copy) | `Timeline` | How I got here |

## Fora (de propósito)
- Gráfico de pizza ou donut para qualquer coisa: a régua pede barra segmentada.
- Linha do tempo de commits, gráficos de tráfego ou qualquer número que o copy não traz.
- Refunds/consistência da Veloe: fica em texto (o texto já foi liberado; desenhar o fluxo exporia mais do que ele).

## Produção (etapa 3)
Os rótulos dos visuais (EN e PT) estão em `design/prototype/visuals.js`, com a frase de origem. Na implementação em Next, eles devem morar junto do copy no career-kb (bloco estruturado no frontmatter de cada case), para o texto continuar com uma fonte só.
