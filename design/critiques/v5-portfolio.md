# Crítica cega > protótipo v5 do portfolio (desktop retrô com janelas)

Revisão feita no navegador (Playwright/Chromium) em 1440x900, 1280x720 e 390x844, nas rotas `/`, `/work`, `/work/onofre-ai-sales-agent`, `/about`, `/projects`, `/projects/frog-ui` e `/pt`. Testei roda do mouse, setas, PageDown, espaço, Home/End, os menus Work e Projects, a barra de tarefas (abas, setas e a seta de "próximo case" no fim), o terminal (`help`, `ls work`, `ls projects`, `open onofre`, `open frog-ui`, `contact`, `whoami`, `pt`, `cat stack`), arrastar janela, os botões _ □ ×, ícones da área de trabalho, swipe por toque no celular e troca de idioma no meio da página. Nenhum erro de console em nenhuma rota.

Capturas: `/tmp/claude-1000/s/451353419862/scratchpad/v5-portfolio/` (prefixos `d1440-`, `d1280-`, `m390-` para as telas e `i-` para as interações).

Leio com dois chapéus: o recrutador técnico com 30 segundos e o tech lead com 5 minutos. Decisões do dono que não contesto: o passo de rolagem (uma tela por viewport) e o frog-ui destacado só em Projects.

## Teste dos 30 segundos

- **Quem é > Ok.** "EZEQUIEL NILO (niloodev)" em pixel verde enorme, "Senior Fullstack Software Developer" logo abaixo e São Paulo + 7 anos no primeiro parágrafo. Não tem como errar. No celular também fica no topo.
- **O que faz > Ok.** "Eu construo servidores MCP e agentes de IA que agem com segurança em sistemas reais, e modernizo produtos web e mobile com Flutter, Angular e micro-frontends." É uma frase de posicionamento de verdade, não um "apaixonado por tecnologia". Os empregadores atuais (Prezensa, Veloe, Cheesecake Labs) já aparecem.
- **Melhor trabalho > Ok no desktop, Parcial no celular e em 1280x720.** Em 1440x900 a janela `featured/` mostra os dois cases de IA, com números (2 a 4 semanas por página virando 2 posts e 1 a 2 páginas por semana; 840 testes e 90% de cobertura), na primeira dobra, ao lado do nome. Isso é o melhor da home. Em 1280x720 a mesma janela só cabe o primeiro case (o Onofre some da primeira tela). No celular o melhor trabalho fica na tela 2, porque a tela 1 mostra só o `whoami.txt` e esconde `featured/` atrás de uma aba.
- **Como falar > Ok.** E-mail com botão de copiar no hero, GitHub ao lado, ícone `contact.txt` que leva à tela de contato, `contact` no terminal, e "Email me" no fim da home, do About e de cada case. No celular o link do GitHub do hero cai 12 px abaixo da janela (precisa rolar dentro dela), mas o e-mail fica visível.

Veredito do recrutador: passa. Em 10 segundos eu sei nome, cargo, especialidade (IA com pessoa no controle + modernização mobile/web), dois cases com números e o e-mail. O conceito de "computador antigo" não atrapalha a leitura, e isso é raro em portfolio temático.

## Nota geral: 7,5/10

- **Conteúdo: 8,5/10.** O ponto mais forte do site. Cada case diz problema, o que fiz, resultado, stack e relacionados; as afirmações vêm com fato logo atrás (7 ferramentas só de leitura e 1 que só registra proposta; 100 componentes e 447 stories com axe; 25,5 MB de RAM). O About tem linha do tempo honesta, "How I work" com princípios que um tech lead reconhece, e cinco recomendações com nome e cargo. Perde ponto porque os cases são 100% texto: nenhuma imagem, diagrama ou trecho de código dentro de um case (ver "o que precisa de conteúdo novo"), e porque o mesmo case tem três nomes diferentes (ver navegação).
- **Conceito: 8/10.** "Cada tela é uma área de trabalho com janelas" funciona melhor do que eu esperava: os nomes de arquivo (`whoami.txt`, `what-i-did/01.md`, `reviews/tiago.txt`, `next.md`) fazem a metáfora trabalhar a favor do conteúdo, a troca de tela com efeito de tubo é discreta, e a cor verde do frog-ui amarra tudo sem mascote. Não é "template portfolio" nem "all style no substance". Perde ponto pelas telas meio vazias, que fazem o desktop parecer desarrumado em vez de intencional (detalhe abaixo).
- **Interação de SO: 7,5/10.** Arrastar funciona (só em telas largas com mouse, o que está certo), _ enrola a janela até a barra de título, □ maximiza e o rótulo vira "Restore size", × fecha e aparece uma bandeja de "restaurar" com chips no rodapé da área de trabalho (ótimo detalhe). As setas do teclado rolam primeiro a janela longa e só depois trocam de tela, e o foco vai para o título da tela nova. O terminal responde bem, inclusive erro útil (`cat: stack: no such file. Try ls work or ls projects.`). Perde pontos por: Esc não restaura janela maximizada; o estado das janelas (fechada, enrolada, arrastada) some ao sair e voltar para a tela, sem aviso; janelas em 1280x720 passam por baixo da barra de tarefas; o _ "minimizar" na verdade enrola no lugar, o que é mais Mac OS 8 do que Windows 95 (ok, mas o rótulo "Minimize" vira "Expand", então a linguagem é inconsistente).
- **Celular: 6,5/10.** Nada quebra, não há rolagem horizontal, o swipe rola primeiro a janela e depois troca de tela, o menu hambúrguer e o seletor de telas no rodapé funcionam. O problema é que no celular cada tela vira "uma janela por vez com abas em cima", então muita coisa importante fica atrás de uma aba que ninguém toca: as quatro capturas de projetos, três das quatro recomendações, a lista de passos do "What I did", e principalmente o `next.md` com o botão de próximo case e o e-mail. São duas camadas de abas (abas de janela em cima e seletor de telas embaixo), e a de cima corta o rótulo na borda ("frog-devland.png", "revie...").

## Clareza da navegação

O que está claro:

- Três camadas com papéis distintos e bem separados: barra de menu = páginas, barra de tarefas = telas desta página (com contador 2/5 e setas), terminal/ícones = atalhos. O breadcrumb `~ / work / onofre-ai-sales-agent` na barra de tarefas é uma ótima âncora de "onde estou".
- O fim de um case aponta para o próximo: a seta da direita troca de ↓ para › e o rótulo acessível vira "Next case: Flutter add-to-app in a payments app"; clicar leva para o próximo case. `next.md` repete isso com botão grande e o e-mail.
- Trocar o idioma no meio da página mantém a tela: `/about#how-i-got-here` vira `/pt/about#como-cheguei-aqui`, o case em "What I did" vira "O que eu fiz", a home em "What people say" vira "O que dizem". Muito bem feito.

O que confunde:

1. **O mesmo case tem três nomes.** No card: "Modernizing a payments app and its back office". No menu Work e no `next.md`: "Flutter add-to-app in a payments app". No `ls work`: `veloe-flutter-app`. O mesmo acontece com o Onofre ("Onofre: an AI sales agent that only acts after a person approves" no card, "AI sales agent in Slack with human approval" no menu e no `<title>`). O recrutador que clica num nome e chega em outro hesita.
2. **Rótulos da barra de tarefas cortados.** Quando uma tela junta várias seções, o rótulo vira "Overview · AI agents and ...", "How I got here · How I wo...", "Education and languages ·...", "Featured · Also open sour...", "By the numbers · Stack · ...". É justamente a barra que explica a página, e ela fica ilegível. Títulos de janela também cortam ("ALSO-WORK...", "EDUCATION-AND...").
3. **"Work" e "Projects" são menus, não links.** Clicar em "Work" abre a lista; para ir à página `/work` é preciso escolher "All work". Um clique a mais no caminho mais comum, e "About" ao lado é link direto, então o comportamento muda entre vizinhos.
4. **Ordem do menu Projects é alfabética** (blocari-cms, bootstrap-architecture-atomic, frog-devland, frog-ui...), igual ao `ls projects`, enquanto a página Projects destaca frog-ui, frog-devland, magista-rpg e Lycaria nessa ordem. Por isso o "Next project" do frog-ui é Lycaria, pulando os outros dois destaques. A ordem de "próximo" deveria seguir a ordem da página.
5. **A seta de próximo case é discreta demais.** Só o ícone muda (↓ para ›), sem texto visível nem tooltip. Rolar ou apertar ↓ na última tela não faz nada, então quem navega por roda chega ao fim e fica parado sem sinal de que existe um próximo case, a não ser pelo `next.md`.
6. **Ícones da área de trabalho só existem na home.** Nas outras páginas a coluna some e o layout pula para a esquerda. Não é grave, mas quebra um pouco o "mesmo computador".

## Telas vazias e janelas com poucas linhas de rolagem

Telas com muito vazio (1440x900 salvo indicação):

- **Home > "What people say"**: quatro janelas curtas ocupam só a metade de cima; uns 45% de tela preta embaixo (`d1440-home-3.png`).
- **Home > "Stack · Let's talk"**: duas janelas na faixa de cima, mais da metade da tela vazia (`d1440-home-4.png`).
- **About > "What I do now"**: uma janela só, ocupando dois terços da largura e metade da altura (`d1440-about-1.png`).
- **About em 1280x720 > "How I work"**: como o About se reparte em 7 telas nessa altura, "How I work" fica sozinho, com mais da metade da tela vazia (`d1280-about-3.png`).
- **Work > tela 2** e **Projects > "Featured · Also open source"**: terço de baixo vazio.
- **Case > "What I did"** (Onofre e frog-ui): a janela de detalhe `01.md` tem 4 linhas de texto num quadro de ~460 px de altura; uns 280 px de vazio dentro da janela, acima do "Previous / 1 of 6 / Next" (`d1440-work_onofre-ai-sales-agent-1.png`).
- **Celular > "What people say", "Open source", "Result"**: uma janela curta no topo e 50 a 60% da tela vazia, enquanto as outras janelas da mesma tela ficam escondidas em abas.

Janelas com só um pouquinho de rolagem interna (o pior caso: parece que cabe, mas o fim está escondido):

- **1280x720, home > `featured-work/`**: 120 px a rolar, e a janela passa ~24 px por baixo da barra de tarefas (fundo da janela em 696 px, barra começa em 672 px). Em `/pt`, 163 px.
- **1280x720, About > `stack.md`**: 36 px a rolar e ~32 px por baixo da barra; a linha "Also used" aparece cortada (`d1280-about-5.png`). `how-got-here.md`: 90 px. `reviews/tiago.txt`: 18 px.
- **1280x720, Work > `ai-agents-mcp/`**: 20 px.
- **390x844, home > `whoami.txt`**: 12 px, e é exatamente onde está o link do GitHub. `/pt`: 43 px. About > `about.md`: 62 px. Projects > `featured/`: 94 px.

Em 1440x900 não encontrei nenhuma janela com rolagem interna, o que mostra que o encaixe funciona quando há espaço; o problema aparece na faixa de 700 a 800 px de altura, que é a de muito notebook.

## Top 5 refinamentos sem conteúdo novo

1. **Usar o vazio para crescer, não para sobrar.** Quando a tela tem sobra vertical, distribuir as janelas na altura toda (cascata mais aberta, segunda coluna mais baixa) ou juntar a tela vazia com a vizinha: "What people say" + "Stack · Let's talk" cabem numa tela em 1440x900; "What I do now" cabe junto do Overview ou de "How I got here". Na janela de passos do "What I did", encolher a altura ao texto do passo mais longo em vez de um quadro fixo. E nunca deixar uma janela "sobrar" 12 a 120 px: se falta pouco, reduzir espaçamento ou a escala da tela até caber (a regra de piso de leitura já existe) e manter toda janela acima da barra de tarefas.
2. **Um nome por case.** Usar o mesmo título curto no card, no menu Work, no `next.md`, na seta da barra de tarefas e no `<title>` (o título longo pode ficar como subtítulo dentro do case). Mesma coisa para o slug no `ls work`, que pode mostrar o título curto ao lado.
3. **Barra de tarefas legível.** Rotular a aba pela primeira seção ("How I got here", "Education", "By the numbers") e deixar o nome completo no `title`; ou permitir que a aba ativa se expanda e as inativas encolham. Na última tela de um case/projeto, mostrar o texto "Next: Flutter add-to-app ›" visível na barra, não só o ícone.
4. **Celular: menos abas, mais pilha.** Em telas com janelas curtas (reviews, result/stack/related/next, open source com capturas), empilhar as janelas numa coluna rolável em vez de esconder em abas; no mínimo, deixar `next.md` sempre visível no fim do case e mostrar o `featured/` na primeira tela da home, logo abaixo do hero, para o melhor trabalho entrar nos 30 segundos também no celular.
5. **Pequenos acertos de SO e de ordem.** Esc restaura janela maximizada; "Minimize/Expand" vira "Minimize/Restore" (ou "Roll up/Roll down") para bater com o comportamento; ordem de "Next project" e do menu Projects igual à da página (frog-ui, frog-devland, magista-rpg, Lycaria, e depois os outros); "Work" e "Projects" navegam ao clicar no rótulo e abrem a lista pela setinha (ou o primeiro item do menu fica claramente "Ver todos"). Opcional: lembrar o estado das janelas da tela durante a visita, para fechar não parecer "não funcionou" quando a janela volta.

## O que precisaria de conteúdo novo

- **Algo visual dentro dos cases.** Hoje cada case é só texto em janelas. Sem prints de clientes (decisão certa), ainda dá para ter um diagrama de arquitetura desenhado pelo autor (fluxo do Onofre: modelo > proposta > aprovação no Slack > worker), um trecho de código curto que prove uma decisão ("7 ferramentas de leitura e 1 de proposta" vira um bloco de 10 linhas), ou um antes/depois de número (PageSpeed 78 > 98). Para o tech lead de 5 minutos, isso vale mais do que qualquer efeito.
- **Resultado com número em todos os cases.** Onofre e o site da Cheesecake têm; Alelo ("as outras equipes adotaram a correção") e Bauducco (328.503 visitantes do evento, não do mural) podem ganhar um número do próprio trabalho, se existir.
- **Uma foto no hero**, se o dono quiser (hoje só aparece no About). Ajuda o recrutador a lembrar da pessoa, e o `photo.webp` já existe como janela.
- **LinkedIn e CV/PDF**, quando houver: o recrutador procura os dois por reflexo, e o PRODUCT.md já prevê o LinkedIn quando voltar.
- **Um "disponibilidade/interesses" de uma linha** no "Let's talk" (tipo de conversa, fuso, remoto ou não), coerente com o tom "aberto a boas conversas", para o contato não depender só do e-mail.

## Resumo

É o melhor dos protótipos temáticos que já vi passar por essa régua: o conceito serve ao conteúdo em vez de competir com ele, e o conteúdo é forte, específico e com números. O que falta é acabamento de layout (telas meio vazias e janelas que sobram poucos pixels ou passam por baixo da barra em 1280x720), coerência de nomes entre card, menu e "próximo", e um modo celular que mostre mais e esconda menos atrás de abas.
