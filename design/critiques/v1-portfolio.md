# Crítica v1 > portfólio (revisão cega, ótica de visitante)

Revisor sem acesso ao código, julgando só o que aparece na tela e o que acontece ao interagir. Base: protótipo em `http://127.0.0.1:4321/`, capturas em 1440x900 e 390x844, navegação real com teclado, roda do mouse, clique no trilho e swipe de toque emulado.

Personas:

- **(a) Recrutadora técnica internacional**: 30 segundos, lê em inglês, quer nome, senioridade, foco, prova e um jeito fácil de abrir conversa (de preferência LinkedIn).
- **(b) Tech lead sênior**: lê um case inteiro se o primeiro parágrafo convencer, procura decisões técnicas, trade-offs e evidência, usa Ctrl+F.

Objetivo do site: visibilidade e "aberto a boas conversas", não busca ativa de emprego.

---

## 1. Teste dos 30 segundos

| Pergunta | Nota | Por quê |
|---|---|---|
| Quem é | **Ok** | O nome em pixel font coral domina a primeira tela e vem com o cargo "Senior Fullstack Software Developer" logo abaixo. São Paulo, 7+ anos e ex-Tech Lead aparecem no primeiro parágrafo. Impossível errar. |
| O que faz | **Ok** | "I build MCP servers and AI agents that act safely on real systems, and I modernize web and mobile products" é uma frase de posicionamento clara e atual. Duas frentes, mas as duas estão nomeadas. |
| Melhor trabalho | **Parcial** | Nada do trabalho aparece na primeira tela. É preciso descer para a tela 2, e lá estão 7 itens de peso visual idêntico (mesmo tamanho de título, mesmo corpo de texto, sem imagem). Os títulos são ótimos ("Onofre: an AI sales agent that only acts after a person approves"), mas a página não diz qual é o carro-chefe. |
| Contato | **Parcial** | E-mail e GitHub já estão no hero, o que é ótimo. Mas não há LinkedIn em nenhuma página (verificado no HTML de home, about, work e projects), e a frase que comunica o objetivo ("Always up for a good conversation...") só aparece na tela 6/6. Para uma recrutadora internacional, a ausência de LinkedIn é o maior atrito do site. |

Resumo: em 30 segundos a recrutadora sabe quem é e o que faz, mas sai sem ter visto uma prova e sem o canal que ela usaria.

---

## 2. Nota do portfólio: **7/10**

- **Conteúdo: 8,5/10.** É raro ver um portfólio de dev com esse nível de especificidade honesta: "7 read-only tools and 1 tool that only files a proposal", "about 840 tests, a 90% coverage floor", "PageSpeed 78 to 98/100", "Button under 1.5 KB gzip (measured 0.7 KB)". Os cases seguem problema, o que fiz, resultado, stack. Os depoimentos têm nome, cargo e empresa. Os títulos dos cases são frases de resultado, não nomes de projeto. Isso é exatamente o que um tech lead quer ler.
- **Apresentação: 6/10.** A identidade é marcante (git log como estrutura, pixel font, trilho de commits), mas o site é 100% texto: zero imagens na home, zero em work e projects, e só a foto pequena do About. Um design system (frog-ui) é apresentado sem um único componente visível. A divisão em telas cria vazios grandes em seções curtas e esconde o conteúdo das outras telas do Ctrl+F. O último quarto do "showing" ainda é "telling".
- **Conversão: 6/10.** Os CTAs do hero funcionam, mas faltam LinkedIn, um sinal explícito de disponibilidade perto do topo e uma saída no fim de cada case.

O que separa este 7 de um 9 é quase todo resolvível: mostrar (diagramas, prints, componentes vivos) e tirar atrito da navegação.

---

## 3. A navegação tela a tela ajuda ou atrapalha?

Comportamento observado:

- Roda do mouse e trackpad rolam livremente (não há sequestro de scroll). O hash e o indicador "Screen n/6" acompanham.
- Seta para baixo, PageDown e Espaço avançam: rolam dentro de uma tela longa e só depois pulam para a próxima. End vai para a última tela, Home volta ao topo.
- Clique no trilho à esquerda leva direto à tela. O botão Voltar do navegador volta para a tela de onde o visitante saiu (usa replaceState, sem poluir o histórico). Muito bem feito.
- As telas inativas ficam com `visibility: hidden`. Consequência prática: na home, Ctrl+F por "Bauducco" não encontra nada enquanto a tela 2 não está ativa.

### (a) Recrutadora

**Ajuda:**
- O trilho de commits no desktop funciona como sumário. Em 2 segundos ela vê que existem "Featured work", "What people say" e "Let's talk", e pode clicar direto.
- O "Screen 1/6" com barra de progresso responde a "quanto falta?", algo que um site de scroll comum não responde.
- Como o scroll é livre, ela não sente que está "presa num slideshow".

**Atrapalha:**
- Telas curtas ocupam a viewport inteira com 60 a 70% de vazio: Stack na home, e Problem, Result, Stack e Related nos cases. Ao rolar, parece que a página acabou.
- Um case tem 6 telas, mas o conteúdo caberia em 3. Para quem está só passando o olho, são 6 paradas.
- A tecla "↓" desenhada no rodapé parece um botão, mas não é clicável (é um `<kbd>` decorativo). O "next: Featured work" ao lado também é texto estático. Quem usa mouse clica e nada acontece.
- Os hashes (7d2430e, 314c6d6...) são ruído para ela. Hoje o contraste baixo os deixa inofensivos; não suba esse contraste.

### (b) Tech lead

**Ajuda:**
- A metáfora de git log ("commit 4fd84b4 > What I did", "end of log") é coerente e mostra cuidado de produto. Ele vai notar e gostar.
- Separar "What I did" em subtítulos técnicos ("Rules live in code and in the database, not in the prompt") deixa o case fácil de escanear, e a tela segura o foco nele.

**Atrapalha:**
- **Ctrl+F não funciona entre telas.** Tech lead procura "Postgres", "Kubernetes", "Flutter" com Ctrl+F. Hoje só a tela ativa é pesquisável. Isso quebra o hábito mais comum de leitura técnica.
- Pela mesma razão (`visibility: hidden`), leitores de tela navegando pelo cursor virtual provavelmente não alcançam o conteúdo das telas inativas. Vale confirmar com NVDA ou VoiceOver.
- Stack e Result em telas separadas tiram o contexto: o resultado vem numa tela com 3 bullets e muito vazio, e o leitor perde o fio do que acabou de ler.
- No fim do case, "end of log" é um beco sem saída: não há "próximo case", e não há "fale comigo sobre isso".

**Veredito:** a metáfora vale manter, porque é o que torna o site memorável. O mecanismo precisa de três ajustes: conteúdo pesquisável, telas curtas agrupadas e rodapé clicável.

---

## 4. Memorável x genérico

### Memorável
- O nome gigante em pixel font coral com glow sobre fundo quase preto, com `commit 7d2430e (HEAD -> main)` acima. É uma assinatura visual de verdade.
- O trilho de commits como navegação, e "end of log" como fim de página.
- Os títulos dos cases como frases de resultado: "Onofre: an AI sales agent that only acts after a person approves", "Unblocking a micro-frontend migration in one week".
- Os números específicos e verificáveis (25.5 MB de RAM, 447 stories com axe, 328,503 visitantes na BGS).
- O "Reviewed-by:" nos depoimentos: piada de git que ainda dá credibilidade.
- O PT completo e bem traduzido ("Tela 1/6", "Vamos conversar", "para seguir").

### Genérico
- A seção "Stack" com lista de tecnologias separadas por "·" aparece em todo portfólio. Aqui ela ganha pontos por dizer "where I used it", mas visualmente é a tela mais fraca.
- "Featured work" como lista de 7 itens textuais iguais. É o padrão "resume website" que a skill desaconselha: lista no lugar de vitrine.
- Botões "Case studies / About me" com cara de template.
- A repetição de "Ezequiel Nilo (niloodev)": 3 vezes na home, 4 no About e no "By:" de cada case. Para humanos, soa como texto escrito para SEO, não para leitura.
- O "(niloodev)," solto à direita do nome no hero, com uma vírgula pendurada, parece erro de layout.

---

## 5. Experiência mobile (390x844)

**Funciona bem:**
- Não há overflow horizontal.
- O nav (Work, Projects, About, PT) cabe numa linha.
- O hero é legível: o nome quebra bem e os CTAs aparecem perto de y=650.
- O trilho some e o indicador "Screen n/6" no rodapé cumpre o papel.
- A abertura do case (título, TL;DR e metadados) cabe numa tela e é a melhor tela mobile do site.

**Problemas observados:**
1. **O título da seção fica escondido ao entrar na tela.** Na home, ao entrar em "Featured work" por swipe, o `h2` fica em y=-90 (acima da viewport, sob o header) e a tela começa no parágrafo. O visitante não vê o nome da seção.
2. **Um swipe longo pode pular uma tela inteira.** Com um swipe de ~380 px no fim de "What people say", a página foi direto para "Let's talk" e pulou "Stack". Com swipes curtos, "Stack" aparece. Em telefone real, com inércia, isso tende a acontecer mais.
3. **"Featured work" no mobile tem cerca de 4 viewports de altura**, mas continua sendo a "tela 2/6". A metáfora de telas se dilui: o contador fica parado enquanto o visitante rola muito.
4. **O rodapé fixo ocupa ~58 px** (cerca de 7% da altura) e trunca o rótulo ("next: Featured ..."). Some a isso o header de 52 px: sobram ~730 px úteis.
5. O efeito de "tela ligando" foi capturado no meio em "Let's talk" (título cortado ao meio). Como dura ~260 ms, não é grave, mas em celular lento pode se estender.

---

## 6. Correções priorizadas

### 6A. Layout e interação (exatas, sem conteúdo novo)

1. **Deixar todo o conteúdo pesquisável e acessível.** Não usar `visibility: hidden` nas telas inativas. Animar só a tela que entra (opacity e transform) e manter as outras visíveis no DOM e na árvore de acessibilidade. Se for preciso esconder, usar `hidden="until-found"` para o Ctrl+F revelar e ativar a tela encontrada.
2. **Mostrar o melhor trabalho já na tela 1.** Abaixo dos CTAs do hero, colocar um bloco `git log --oneline -3` com os 3 cases principais, cada um em uma linha clicável (hash + título curto + métrica). Ex.: `77bf301 MCP server for marketing · 2-4 weeks → same week`, `e1530ee Onofre AI sales agent · 1 week, 840 tests`. Isso resolve o "Parcial" de melhor trabalho sem rolar.
3. **Hierarquia em Featured work.** Os 2 primeiros itens em destaque, com título maior e uma métrica extraída em linha própria, em cor de acento ("2 blog posts + 1-2 pages/week, no dev in the loop", "840 tests · 90% floor · 1 week"). Os outros 5 em formato compacto: título + metadados, com o corpo em 1 linha.
4. **Agrupar telas curtas.** Regra: se uma seção ocupa menos de ~45% da viewport, ela divide a tela com a seguinte. Nos cases, juntar Result + Stack + Related numa tela "Result" (stack como linha de metadados, related como links no rodapé da tela): de 6 telas para 4. Na home, juntar Stack com Let's talk, ou mover Stack para o About.
5. **Rodapé clicável e fim de log útil.** Transformar "next: X" e a tecla ↓ num único `<a>` ou `<button>` que avança de tela. Na última tela, esconder "↓ to go on" e trocar "end of log" por ações: no case, "next case: <título> →" e "talk about this → e-mail"; na home, "back to HEAD ↑".
6. **Mobile: offset de snap e um swipe = no máximo uma tela.** Aplicar `scroll-padding-top` igual à altura do header + 16 px para o `h2` nunca ficar sob o header. Limitar a navegação a uma tela por gesto, ou desligar o snap abaixo de 768 px e manter só o contador. Encurtar o rodapé mobile para ~44 px e mostrar só "2/6" com a barra.
7. **Sinal de conversa no topo.** Uma linha de status no estilo terminal, perto do header ou acima do nome: `status: open to good conversations · reply < 48h`. O "Let's talk" na tela 6 continua, mas o sinal precisa aparecer em 30 segundos.
8. **Limpar o hero.** Tirar o "(niloodev)," pendurado ao lado do nome e colocar o handle numa linha menor abaixo, ou só no header. Cortar as repetições de "Ezequiel Nilo (niloodev)" no corpo do texto (uma por página basta; o SEO fica no `<title>` e nos metadados).
9. **Work index sem tela de prosa.** A tela 1 de /work é um parágrafo de 7 linhas sozinho num mar escuro. Reduzir para 1 ou 2 linhas e começar a lista de cases na mesma tela.
10. **Projects e Work com coluna mais larga no desktop.** Em 1440, a coluna de texto ocupa ~620 px e sobram ~450 px vazios à direita. Usar esse espaço para a mídia (item 1 de 6B) ou para os metadados do case numa coluna lateral.

### 6B. Precisa de conteúdo novo

1. **Visuais nos projetos, começando pelo frog-ui.** Um design system sem nenhum componente na tela é a maior oportunidade perdida. Incorporar uma grade viva de 6 a 8 componentes (o site já é feito com eles) ou um GIF do Storybook. Depois: print do frog-devland, um mapa do magista-rpg.
2. **Diagrama de arquitetura do Onofre** (agent read-only → proposal → aprovação no Slack → worker determinístico → Postgres com trigger) e um print sanitizado da aprovação no Slack. É o case que mais impressiona um tech lead, e hoje ele precisa imaginar tudo.
3. **LinkedIn** no hero, no Let's talk e no Quick facts do About. Para uma recrutadora internacional é o canal padrão. Opcionalmente, um CV em PDF de 1 página.
4. **Resultado do Onofre com número de impacto.** O "What I did" é rico, mas o "Result" diz só "built in one week, in production". Falta algo como horas por semana poupadas, propostas por semana ou taxa de aprovação.
5. **Fuso e formato de trabalho** em Quick facts e Let's talk: "UTC-3, overlap with US East and EU mornings, remote". Isso responde a primeira pergunta de quem está fora do Brasil.
6. **Fonte dos depoimentos.** "From public recommendations" pede um link para as recomendações originais (provavelmente no LinkedIn). Isso converte alegação em prova.
7. **Um trecho de código ou texto técnico** (ex.: o guard module que impede criar "user" à mão, ou um post curto sobre "rules in the database, not the prompt"). Mostra comunicação e qualidade de código, que a skill lista como o que tech leads procuram.
8. **Foto pequena na home** (avatar de 32 a 48 px no hero ou no header). Hoje o rosto só aparece no About.
