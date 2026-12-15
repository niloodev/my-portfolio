# Crítica cega v6 > portfolio (desktop retrô com janelas + visuais)

Revisor: olhar de recrutador técnico (30 segundos) e de tech lead (5 minutos), com a lente da skill `interactive-portfolio`.
Protótipo: `http://127.0.0.1:4321/`, testado com Playwright em 1440x900, 1366x768 e 390x844 (toque).
Capturas: `/tmp/claude-1000/s/451353419862/scratchpad/v6-portfolio/` (prefixos `1440x900_`, `1366x768_`, `m390_`, `m390b-` e `i-` para as interações).

Decisões do dono que não discuto: um passo de rolagem por tela, frog-ui só em Projetos, visuais só com números que já estão no copy.


## 1. Teste dos 30 segundos

| Pergunta | Nota | Por quê |
|:-|:-|:-|
| Quem é | **Ok** | "EZEQUIEL NILO (niloodev)" enorme, cargo logo abaixo, São Paulo, 7+ anos, ex-Tech Lead. Lê em 3 segundos nas três larguras. |
| O que faz | **Ok** | "MCP servers e agentes de IA que agem com segurança em sistemas reais" + "moderniza web e mobile (Flutter, Angular, micro-frontends)". Posicionamento claro e raro. |
| Melhor trabalho | **Parcial** | A janela `FEATURED/` da home mostra títulos fortes, mas cada cartão traz empresa, ano e stack, não o número que prova (o "2 a 4 semanas > 2 posts por semana" e o "1 semana, ~840 testes" só aparecem na tela 2). Em 1440x900 o link "All featured work" fica **coberto pelo terminal** (confirmado com `elementFromPoint`). No celular `featured/` é uma aba atrás de `whoami.txt`: quem não toca não vê nenhum case na primeira tela. |
| Como falar | **Ok** | E-mail com botão de copiar no hero, GitHub ao lado, ícone `contact.txt` leva à tela de contato, e todo case termina com "Or write to me". Faltam CV e LinkedIn (ver seção 8). |

Resumo do recrutador: em 30 segundos eu sei quem é, o que faz e como escrever. "Qual o melhor trabalho" depende de eu rolar uma tela; com um número por cartão no hero isso vira Ok.


## 2. Nota: **7,8 / 10**

| Eixo | Nota | Comentário curto |
|:-|:-|:-|
| Conteúdo | **8,5** | Cases com problema, decisão, resultado e números verificáveis; voz em primeira pessoa; recomendações reais. Perde por repetição (o mesmo número aparece 3 vezes na mesma tela) e pela falta de um artefato concreto (código, print, relatório). |
| Conceito | **8,0** | O desktop com janelas `.md/.svg/.csv` é memorável e coerente: o visual vira "um arquivo aberto", não um enfeite. Fica abaixo de 8,5 porque alguns visuais são decoração com cara de dado (seção 3) e porque a paleta dos gráficos de partes foge do verde do frog-ui. |
| Interação de SO | **7,5** | Setas, Home/End, menus, barra de tarefas, "Next case", troca de idioma que mantém a tela, arrastar, `_ □ ×` e a prateleira de reabrir funcionam. Perde pela roda do mouse sem retorno (7 cliques sem nada acontecer), pelo terminal tapando link e por rótulos de aba repetidos ou cortados. |
| Mobile | **6,5** | Nada quebra, sem rolagem lateral, "Next case" visível. Mas no celular os visuais ficam escondidos atrás de abas (a primeira aba é sempre o texto), o eixo do gráfico de renderizadores encavala e três telas rolam por dentro da janela. |


## 3. Os visuais deixam os cases mais convincentes para um tech lead?

Sim, **quando o visual mostra uma decisão**. Não, quando só redesenha um número que já está escrito ao lado.

### Funcionam

- **`approval.svg` (Onofre).** O melhor do conjunto de Work. Cinco caixas, uma em verde com ícone de pessoa: "A person approves". Um tech lead entende a arquitetura de segurança em 2 segundos, antes de ler o texto. É exatamente o que o case quer provar.
- **`renderers.csv` (frog-devland).** O melhor do site. 183 MB contra 25,5 MB, com eixo, tabela alternativa e a frase "Identical screenshots; the CPU renderer became the default." É uma decisão medida, não uma opinião. É o tipo de prova que um tech lead procura.
- **`budgets.csv` (frog-ui).** Medidor é a forma certa para orçamento: "0,7 / 1,5 KB", "57,3 / 60 KB". Mostra disciplina de engenharia que o texto sozinho deixaria abstrata.
- **`memory.csv` (frog-devland), parte de RAM.** 25,5 e 40,6 MB contra a meta de 200 MB: a folga é a mensagem e o medidor mostra a folga.
- **`publish.svg` (Cheesecake).** Mesmo raciocínio do Onofre: "A person publishes" em verde, "none deletes" nas ferramentas. Funciona, com dois senões: "cheesecakelabs.com" estoura a caixa em 1440, e o diagrama fica parado ao lado de um documento paginado cujo item 1 fala de outra coisa (a reconstrução do site); o diagrama pertence ao item 3, "An MCP server built for the marketing team".
- **`stage.svg` (bootstrap).** Os dois portões humanos em verde ("I validate", "I approve") contam o método inteiro. Ver seção 4.
- **`pagespeed.csv` (OKN).** Simples e honesto, 78 > 98. Funciona, mas é fraco: o mesmo par de números está no título da janela vizinha, no corpo e no medidor.

### Não funcionam (decoração com cara de dado)

- **Medidor de cobertura 90/100 (Onofre).** Um piso de cobertura desenhado como barra quase cheia parece "progresso 90%". Não diz nada que "90% coverage floor" não diga melhor.
- **`numbers.csv` (Cheesecake).** "2 + 1-2 a week" e "32 + 6" são enigmas dentro de um bloco; o leitor precisa da legenda para decifrar. O antes ("2-4 weeks, per page") e o depois ("posts + pages a week") estão em **unidades diferentes**, então não se comparam à primeira vista. As 80 URLs mantidas (o número mais técnico) só aparecem na legenda e os 790 testes nem entram.
- **Barras de partes** (`components.csv` 41/55/4, ferramentas MCP 12/24, `templates.csv` 7/4/2/2/27). Proporção de categorias não é argumento para ninguém. Pior: usam rosa, amarelo, azul e **vermelho**, fora do verde do frog-ui, e no bootstrap a maior fatia é "27 other templates" em vermelho, que lê como erro e diz que a maior parte é "outros".
- **Blocos de estatística duplicados.** No bootstrap, `BY-THE-NUMBERS.MD` lista 15 capítulos, ~4.300 linhas e 5 checklists, e a janela de baixo repete os mesmos três números em blocos grandes. No frog-ui, 447 e 412 repetem a lista ao lado.
- **`timeline.log` do bootstrap.** Repete os quatro marcos de "How it matured" com menos informação, na mesma tela. (A `timeline.log` do About, ao contrário, ajuda: resume um texto longo.)
- **Glifo "~" da fonte pixel.** "~840" e "~4,300" aparecem como algo parecido com "N840" nas três larguras. Num bloco cujo trabalho é ser lido em meio segundo, isso é o pior lugar para um glifo ambíguo.

Placar: 7 visuais que provam, 6 que enfeitam. A regra que sai daqui: **visual só onde há uma decisão, um limite ou um antes e depois na mesma unidade**.


## 4. A página bootstrap-architecture-atomic conta como ele trabalha com IA?

**Sim, e é a página mais forte do site para o posicionamento.** Em uma tela (a 2) o leitor recebe a regra ("I decide and validate, agents build and review"), o ciclo de 6 passos com os dois portões humanos destacados, e a frase que convence um tech lead cético: "Agents are weak at judging visual fidelity and I am weak at spotting an authorization hole in a diff, so each does the part it is good at." É divisão de trabalho pensada, não entusiasmo com IA. "The same loop, on this site" fecha bem: o próprio portfolio é a prova.

O que falta:
- **Ninguém chega nela.** Na home ela é o último link de um parágrafo "Also open source"; no About aparece só numa tabela de stack. O item "AI with a person in control" de "How I work" (About) não aponta para ela. É a página que explica o método e está escondida no fim de Projetos.
- **Nenhum artefato.** Fala de relatórios de revisores, hooks que bloqueiam e AGENTS.md, mas não mostra nenhum. Um trecho real do repositório (é open source, não depende de cliente) valeria mais que os três blocos de números.
- **A tela 3 (Technical decisions) é a mais vazia do site**: duas janelas no topo e uns 55% da tela em branco em 1440.
- Taskbar cortada em 1366: "Techni…", "Rela…", "How it mat…".


## 5. Telas vazias e janelas com poucas linhas

Medido em 1440x900 (área útil de ~750 px de altura):

| Tela | O que tem | Vazio aproximado |
|:-|:-|:-|
| Todo case e projeto > "Related" (última) | `related.md` com 2 ou 3 itens + `next.md` com 1 botão e o e-mail | ~45% embaixo |
| Todo case > "Result · Stack" | 3 janelas que terminam em ~550 px | ~35% embaixo |
| bootstrap > "Technical" | `technical/` + `01.md` de 3 linhas | ~55% |
| About > "How I work" | uma janela de 4 bullets (330 px) | ~55% |
| About > "What I do now" | uma janela | ~35% |
| OKN > "What I took from it" | `what-took.md` com 3 linhas, `stack.md` com 4 | ~45% |

Janelas com poucas linhas: `what-took.md` (OKN, 3 linhas), `stack.md` do bootstrap (5 linhas), `pagespeed.csv` (duas barras), `next.md` (um botão), `technical/01.md` do bootstrap (3 linhas).

Janelas que rolam por dentro (o oposto): em 1366, `how-i-got-here.md` (+67 px, já com a mesa reduzida a 88%) e `stack.md` do About (+13 px); no celular, `how-i-got-here.md` (+693 px), `featured-work/` da home (+441 px), `what-i-did/01.md` do Cheesecake (+177 px), `stage-closes.md` (+98 px). A rolagem interna funciona com teclado e toque, mas é texto que some na máscara de degradê.


## 6. Interações testadas

| Ação | Resultado |
|:-|:-|
| Roda do mouse | Troca de tela depois de ~800 px (8 cliques de roda). Os 7 primeiros cliques **não dão nenhum retorno visual**: parece travado. O resto do gesto não vaza para a janela nova (bom). |
| Setas, PageDown, Home, End | Perfeito. Uma tecla, uma tela; o foco vai para o H2 da janela da frente; janela longa rola antes de trocar. |
| Menus Work e Projects | Abrem, marcam a página atual, fecham com Esc. Work lista títulos longos e Projects lista nomes de arquivo; coerente com o conceito. |
| Barra de tarefas | Abas e setas funcionam. Problemas: em 1366 a home tem **duas abas "Featured work"** iguais; no OKN duas seções se chamam "Olhar Digital" e a aba do meio corta em "CartaCapital and"; no bootstrap os rótulos cortam. |
| "Next case" no fim | Visível na barra (botão verde) e no `next.md`; leva ao próximo case (Onofre > Veloe). Também aparece no celular. |
| Terminal | `help`, `ls projects`, `contact`, `open onofre`, `open frog-ui`, `cd work`, `pt` funcionam. `whoami` navega para /about em vez de imprimir (surpreende quem conhece o comando). Erros respondem "command not found". |
| Arrastar janela | Funciona pela barra de título; a janela vai para a frente. |
| `_ □ ×` | Minimizar recolhe à barra, maximizar ocupa a mesa, fechar manda para a prateleira com "reabrir". Sair e voltar à tela restaura tudo. |
| Trocar idioma no meio | Excelente: `#result` (3/4) vira `#resultado` (3/4) e volta. Bug: no PT o bloco "Hoje: posts + páginas" corta a unidade em "por seman". |
| Ícone `contact.txt` | Leva à tela de contato da home. |


## 7. Top 5 refinamentos sem conteúdo novo

1. **Cortar os visuais decorativos e deixar só os que provam.** Remover o medidor de cobertura, as barras de partes (componentes, ferramentas 12/24, templates), os blocos de número que repetem a lista ao lado e a `timeline.log` do bootstrap. Nos que ficam, só verde e neutros do frog-ui. No Cheesecake, trocar os blocos "2 + 1-2" e "32 + 6" por um antes e depois do mesmo fluxo, com o texto que já existe ("antes: toda página passava por um dev, 2 a 4 semanas" > "hoje: o agente escreve, uma pessoa publica") e dar às 80 URLs um bloco próprio. Trocar o "~" por "≈" ou "cerca de" nos blocos (ou renderizar o til em fonte não pixel).
2. **Juntar as telas ralas.** "Related" + "Next" cabem na tela "Result · Stack" (o case passa de 4 para 3 telas e termina com o botão do próximo); "Technical" do bootstrap junta com "How it matured"; "How I work" do About junta com "What I do now". O passo continua um por tela, só some o vazio.
3. **Pôr um número em cada cartão do `FEATURED/` da home** (frase que já está no copy dos cases) no lugar da lista de stack, e **destravar o link "All featured work"** que o terminal cobre em 1440. Ligar o item "AI with a person in control" do About e o parágrafo da home à página do bootstrap.
4. **Mobile: visual primeiro.** Nas telas com `.svg/.csv`, abrir a aba do visual por padrão (ou empilhar visual + texto numa rolagem só). Reduzir os ticks do eixo de `renderers.csv` (hoje "50 MB100 MB150 MB200 MB" se encostam) e não cortar "wgpu (GPU, Direc…".
5. **Polir o SO.** Dar retorno à roda (a aba ativa enche ou o contador "1/4" avança em frações enquanto o gesto acumula, sem mudar o passo); rótulos de aba únicos ("Featured work 1/2" e "2/2", "Olhar Digital: infra" e "Olhar Digital: PageSpeed"); corrigir "por seman" e "cheesecakelabs.com" estourando a caixa; `whoami` imprimir a linha do hero no terminal e oferecer `open about`.


## 8. O que precisaria de conteúdo novo

- **Um artefato real por case de IA.** Print ou gravação curta (anonimizada, se autorizada) do Onofre no Slack com a proposta e o botão de aprovar; o admin do Payload com um rascunho criado pelo agente. Hoje o site não tem nenhuma imagem de trabalho de cliente, o que é a maior lacuna para um tech lead.
- **Trechos de código.** Na bootstrap isso não depende de cliente: um pedaço de AGENTS.md, um relatório de revisor com veredito, o hook que bloqueia o commit. No Onofre, a assinatura de uma ferramenta só leitura ou a guarda do worker, se puder sair.
- **Um número de resultado do método.** Quantos achados os revisores pegaram numa etapa, ou quantas rodadas antes de aprovar. Transformaria a bootstrap de "processo descrito" em "processo medido".
- **OKN:** um antes e depois da infraestrutura (servidores ou custo evitado) daria ao case o visual de decisão que ele não tem; hoje só o PageSpeed tem número.
- **CV em PDF e LinkedIn** (quando voltar). Recrutador procura os dois e não acha nenhum.
- **Disponibilidade explícita.** "Always up for a good conversation" é simpático, mas um recrutador quer saber em uma linha se ele aceita conversa sobre vaga, freelance ou só papo técnico.
