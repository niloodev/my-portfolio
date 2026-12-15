# Crítica cega v7 > portfolio "desktop retrô com janelas"

Revisor cego, com duas lentes: recrutador técnico com 30 segundos e tech lead com 5 minutos. Lente da skill `interactive-portfolio` (teste dos 30 segundos, vitrine de projetos, itens obrigatórios de portfolio dev, antipadrões).

Testado no protótipo em `http://127.0.0.1:4321/` com Playwright (Chromium 1255), em 1440x900, 1366x768 e 390x844 (mais uma passada em 320x640). Rotas: home, `/work`, os 7 cases, `/about`, `/projects`, os 7 projetos e `/pt`. Interações: roda do mouse (notch lento e rápido, sobre janela e sobre o fundo), setas, Home/End, menus do topo, barra de tarefas (abas, setas, "Next case"), terminal (`help`, `whoami`, `ls projects`, `open onofre`, comando inválido), arrastar janela, `_ □ ×`, prateleira de janelas fechadas, troca de idioma no meio da página, swipe por toque (CDP) no celular.

Prints em `/tmp/claude-1000/s/451353419862/scratchpad/v7-portfolio/` (`<rota>-<largura>-<tela>.png`, `i-*.png` para interações, `m-*.png` para celular).

Decisões do dono respeitadas e não discutidas aqui: um passo de tela por rolagem; frog-ui em destaque só em Projects; visuais só com números que já estão no copy.

---

## Teste dos 30 segundos

| Pergunta | Desktop (1440 e 1366) | Celular (390) | Por quê |
|---|---|---|---|
| Quem é | **Ok** | **Ok** | Nome enorme em verde no `whoami.txt`, "(niloodev)", cargo logo abaixo, São Paulo e "7+ anos" na primeira frase. Impossível errar a pessoa. |
| O que faz | **Ok** | **Ok** | "I build MCP servers and AI agents that act safely on real systems, and I modernize web and mobile products" está na primeira tela, sem rolar. Posicionamento claro e específico. |
| Melhor trabalho | **Ok** | **Parcial** | No desktop a janela `featured/` divide a primeira tela com o hero e já traz o impacto ("2 blog articles and 1 to 2 pages a week", "about 840 tests, a 90% coverage floor"). No celular ela vira uma aba (`featured/`) atrás do `whoami.txt`: quem não toca na aba só vê trabalho na tela 2. |
| Como falar | **Ok** | **Parcial** | E-mail com botão de copiar no hero, `contact.txt` no desktop, "Let's talk" no fim da home e um `next.md` com e-mail no fim de cada case. Em 390 o e-mail aparece no rodapé da janela; em 320 ele cai para dentro da rolagem da janela e some da primeira vista. |

**Veredito:** no desktop passa limpo, é dos heros mais eficientes que já vi para esse público (nome, oferta, prova e contato numa tela só). No celular passa com ressalva porque a prova fica atrás de uma aba.

**Lente do tech lead (5 minutos):** o caminho hero > case > "What I did" > "Result" funciona e é onde o site ganha. Cada case tem problema, decisões numeradas, um fluxo desenhado que mostra onde a pessoa aprova, e números. O ponto fraco é que as decisões técnicas ficam num paginador "1 of 6": quem tem 5 minutos lê a decisão 1 e talvez a 2. A profundidade existe, mas está escondida atrás de cliques.

---

## Nota: **7,8 / 10**

| Eixo | Nota | Resumo |
|---|---|---|
| Conteúdo | **8,5** | Copy em primeira pessoa, fato logo depois da afirmação, números reais em todo case (78 > 98, 183 MB > 25,5 MB, 840 testes, 7.000+ lojistas). Depoimentos com nome e cargo. Perde ponto pela repetição: o mesmo número aparece duas vezes na mesma tela (bullet e `numbers.csv`) e o "properties" repete o overview. |
| Conceito | **8,5** | O desktop com janelas, nomes de arquivo (`approval.svg`, `budgets.csv`, `timeline.log`), terminal que funciona e barra de tarefas com as telas é coerente e memorável, sem cair em "tudo estilo, nada de prova": cada janela carrega texto real. Escapa do antipadrão de template e do de currículo. |
| Interação de SO | **7,5** | Roda: um notch = uma tela, sobre janela ou fundo, e o gesto contínuo não pula telas. Setas, Home/End, foco no `h2` da tela, abas, setas da bandeja, "Next case", arrastar, minimizar (enrolar), maximizar, fechar com prateleira para reabrir, troca de idioma mantendo a tela: tudo funciona. Perde por detalhes: paginador sem setas ← →, Esc não restaura janela maximizada, rótulos de aba cortados ou com vírgula sobrando, telas quase vazias. |
| Celular | **6,0** | Sem rolagem horizontal em 320, menus e seletor de telas bons. Mas as janelas viram abas e os visuais (a melhor prova) ficam sempre na última aba, que nem cabe inteira na faixa. O toque é rolagem nativa: cerca de 2 swipes por tela, com um swipe "morto" no meio em que nada muda, e o primeiro swipe do hero é comido por 7 px de rolagem interna. O gráfico do frog-devland quebra os rótulos do eixo em 390. |

---

## Visuais: o que prova e o que enfeita

### Provam alguma coisa

| Visual | Onde | Por que prova |
|---|---|---|
| `renderers.csv` (barras) | frog-devland, Technical decisions | O melhor visual do site: uma decisão (CPU por padrão) com a medição que a justifica, 183 MB contra 25,5 MB, e "identical screenshots". É exatamente o que um tech lead quer ver. |
| `pagespeed.csv` (medidores antes/depois) | OKN | Antes e depois, 78 > 98. Simples e lê em 1 segundo. |
| `budgets.csv` (medidores) | frog-ui | Medido contra limite (0,7 / 1,5 KB, 57,3 / 60 KB, 29,3 / 32 KB). Mostra disciplina, não só tamanho. |
| `memory.csv`, parte de RAM | frog-devland | 25,5 e 40,6 MB contra o alvo de 200 MB: prova folga com meta declarada. |
| `approval.svg` e `publish.svg` (fluxos) | Onofre e Cheesecake | Mostram onde fica o portão humano, que é a tese do posicionamento ("sempre com uma pessoa no controle"). A caixa acesa da pessoa é a frase do hero desenhada. |
| `load-order.svg` | Alelo | A correção era a ordem; o fluxo mostra a ordem. Visual e conteúdo dizem a mesma coisa. |
| `stage.svg` | bootstrap-architecture-atomic | Processo com os dois portões que são do autor. Prova método. |

### Enfeitam ou repetem

| Visual | Onde | Problema |
|---|---|---|
| `numbers.csv` (relatório) | resultado de todo case e de vee, magista | Repete os números do `result.md` / `by-the-numbers.md` que está do lado, na mesma tela. Em vee são só 2 linhas, ambas já no bullet vizinho. Ajuda a escanear, mas não acrescenta prova. |
| `components.csv` (41 / 55 / 4) e "36 MCP tools" (12 / 24) | frog-ui, frog-devland | Composição, não qualidade. Ninguém decide nada vendo que há 55 moléculas. |
| `timeline.log` | About, How I got here | Repete os títulos em negrito do texto ao lado. Útil como índice no desktop, redundante na mesma tela. |
| `properties` | topo de todo case e do About | Metadado (empresa, período, papel, stack) que já está no overview. Ocupa meia tela com 5 ou 6 linhas. |
| `layers.svg` (Veloe) e `budgets.csv` (frog-ui) **fora de sincronia** | What I did / Technical decisions | O visual ilustra a decisão 4 (Veloe, back office) e a decisão 3 (frog-ui, budgets), mas a tela abre na decisão 1. Quem lê o texto aberto e olha o gráfico vê duas coisas diferentes. |
| Prints `.png` dos projetos | home Open source, /projects | Funcionam como miniatura, mas são banners de marca com texto ilegível; não mostram o produto em uso. |

---

## Telas vazias e janelas com poucas linhas de rolagem

### Telas com muito fundo vazio (1440x900)

- **About > What I do now:** uma janela só, a metade de baixo e o terço direito vazios.
- **About > How I work:** uma janela de 4 bullets, cerca de 60% da tela vazia.
- **bootstrap > Technical decisions:** índice + detalhe, sem visual, mais da metade de baixo vazia.
- **Última tela "Stack" de Alelo, Nextpress, vee e magista-rpg:** só `stack.md` + `next.md`. É a tela que deveria fechar com força e é a mais rala. Em Alelo, "Result · What people say" (3/4) também é rala; as duas cabem numa tela só.
- **vee > The frog-ui loop · By the numbers:** três janelas pequenas, metade de baixo vazia, e uma delas repete a outra.
- **Home > What people say** e **Home > Stack · Let's talk:** 40 a 50% de fundo embaixo.
- **Em 1366x768, Home > Featured work (2/2):** o corte em duas telas deixa a segunda com um terço vazio.
- **Janela de detalhe do paginador** (`what-i-did/01.md`, `technical/01.md`): a altura é a da decisão mais longa, então a primeira decisão, quase sempre curta, fica com 35 a 45% de janela vazia (Veloe e Onofre são os casos mais visíveis).

### Janelas com poucas linhas de rolagem

- **1366x768, About > How I got here:** 67 px de rolagem; o último parágrafo aparece cortado no fade.
- **1366x768, About > Stack:** 13 px de rolagem só para esconder "For fun: Rust · Tauri · Unity". É o pior tipo: parece completo, não é.
- **390x844, hero `whoami.txt`:** 7 px de rolagem interna; o primeiro swipe é gasto nisso e a tela não muda.
- **390x844, `about.md`:** cerca de 110 px de rolagem.
- (Rolagem longa e honesta em 390, como `featured-work` 1/2 com 440 px e `how-i-got-here` com 690 px, não é problema: é leitura.)

---

## Top 5 refinamentos que não pedem conteúdo novo

1. **Amarrar o visual à decisão aberta.** No paginador de "What I did" e "Technical decisions", ou o visual aparece só na decisão a que pertence (e a janela de detalhe some quando não há visual), ou a tela abre na decisão que tem visual. Hoje Veloe e frog-ui mostram texto da decisão 1 ao lado do gráfico da 3 ou da 4. Junto: deixar ← → trocarem a decisão e reduzir a janela de detalhe à altura do texto atual.

2. **Juntar telas ralas em vez de deixar fundo vazio.** Regras de empacotamento: "What I do now" + "How I work" numa tela; a tela final "Stack" de Alelo, Nextpress, vee e magista sobe para junto do "Result"; bootstrap "Technical decisions" ganha a janela "How it matured" ou o `stage.svg` ao lado. Uma tela com uma janela só deveria ser exceção (hero ou leitura longa), não resto de empacotamento.

3. **Celular: a prova na frente.** Em telas com visual, a aba ativa por padrão deveria ser o visual (ou o visual entra no fim da janela principal, como bloco). Hoje `approval.svg`, `numbers.csv`, `renderers.csv` e `featured/` ficam na última aba, que ainda fica cortada na faixa. Junto: tirar os 7 px de rolagem do hero e consertar o eixo do gráfico de barras em 390 (rótulos "50 MB100 MB150 MB200 MB" colados e "wgpu (GPU, Direc…" cortado).

4. **Cortar a repetição na mesma tela.** Onde `numbers.csv` fica ao lado de um `result.md` com os mesmos números, um dos dois deixa de repetir: ou o relatório vira o cabeçalho do resultado, ou os bullets ficam só com o "porquê" e o relatório com os números. Mesma lógica para `timeline.log` e `properties` (este pode virar uma linha de metadado no rodapé do overview em vez de meia tela).

5. **Polir rótulos e controles de SO.** Rótulos das abas da barra: "How a stage closes · The same loop," termina em vírgula; "PageSpeed from 78" corta justamente o "98", que é a notícia (algo como "PageSpeed 78 > 98" usa o próprio título); em bootstrap os rótulos ganham reticências já em 1440. Esc deveria restaurar janela maximizada. E as duas janelas que rolam poucos pixels em 1366 (How I got here, Stack) deveriam caber ou ganhar a tela inteira.

Menção honrosa: a foto (`photo.webp`) já existe e só aparece no About. Um recorte pequeno no `whoami.txt` ou no `lets-talk.md` ajudaria o recrutador a ligar rosto e nome, sem texto novo.

---

## O que precisaria de conteúdo novo

- **LinkedIn** no hero e no contato (decisão pendente "quando voltar"); recrutador procura esse link primeiro.
- **Evidência visual de produto nos cases de cliente:** prints ou vídeos curtos de telas não existem e não estão autorizados; hoje os cases vivem de texto + diagrama. Um GIF do Onofre no Slack (proposta > aprovar) ou do agente publicando um rascunho no Payload seria a prova mais forte do site.
- **Prints reais dos projetos open source em uso** (frog-devland com ilhas abertas, Storybook do frog-ui, mapa do magista) no lugar dos banners de marca.
- **Trecho de código** em pelo menos um case (o worker que só executa depois da aprovação, ou o import dinâmico do Alelo). A skill pede "code snippets that demonstrate clean architecture decisions"; hoje o tech lead precisa ir ao GitHub.
- **Números para OKN infraestrutura** ("instead of nearly doubling") e para Bauducco além de 328.503 visitantes, se existirem: são os dois cases cujo "antes e depois" não vira visual.
- **Um caminho de leitura para tech lead** (por exemplo "3 decisões de que mais me orgulho" com link direto para a decisão no paginador): pede curadoria e uma frase por item.

---

## O que está muito bom e não deve mudar

- Hero que responde as quatro perguntas numa tela só no desktop.
- Um notch da roda = uma tela, sem pular, sobre janela ou fundo; teclado completo com foco no título da tela.
- "Next case" na bandeja e `next.md` com relacionados + e-mail no fim de cada case: o visitante nunca fica sem próximo passo.
- Troca de idioma mantendo a mesma tela (`#olhar-digital-pagespeed-from-78-to-98` > `#olhar-digital-pagespeed-de-78-para-98`).
- Terminal que responde de verdade (`help`, `whoami`, `ls projects`, `open onofre` navega) e erra com educação ("Try ls work or ls projects").
- Janelas fechadas vão para uma prateleira com "reabrir", e o estado volta ao sair e voltar da tela: brincar não quebra o site.
