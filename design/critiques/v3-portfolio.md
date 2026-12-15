# Crítica v3: portfólio "desktop retrô" (revisão cega)

Revisor sem contexto do código nem de críticas anteriores. Julguei só o que o visitante vê e faz em http://127.0.0.1:4321/ (1440, 768 e 390), com os screenshots prontos e navegação real via Playwright: rolagem por roda e teclado, cliques na taskbar, menu Iniciar, ícones do desktop, comandos no terminal, tentativa de arrastar janelas e iPhone 13 emulado.

Personas: recrutador técnico internacional e tech lead sênior. Cerca de 30 s na home e depois 2 ou 3 páginas. Objetivo do dono: visibilidade e "aberto a boas conversas", sem estar procurando emprego.

---

## 1. Teste dos 30 segundos

| Pergunta | Nota | Por quê |
|---|---|---|
| Quem é | **Ok** | "EZEQUIEL NILO" em pixel gigante, handle, cidade e anos de carreira já na primeira tela. Impossível errar. |
| O que faz | **Ok** | "Senior Fullstack Software Developer" + "MCP servers e agentes de IA que agem com segurança" + Flutter/Angular/micro-frontends. Claro para as duas personas. |
| Melhor trabalho | **Parcial** | Na primeira tela o destaque visual é o banner do frog-ui (projeto pessoal) e uma lista `ls ~/work` de slugs (`cheesecake-labs-payload-mcp`). O trabalho mais forte (Onofre, MCP da Cheesecake) só aparece com títulos legíveis e resultado na segunda tela. A lista ainda vem com anos fora de ordem (2026, 2025, 2026, 2024, 2022, 2023, 2022), o que parece descuido. |
| Contato | **Ok** | E-mail e GitHub na primeira janela, ícone "contact" fixo no desktop e tela "Let's talk" no fim. Falta LinkedIn, que o recrutador internacional procura primeiro (ver seção 6B). |

Resumo: passa no "quem" e no "o quê" com folga; o "melhor trabalho" depende de um scroll e o recrutador lê nomes de arquivo antes de ler resultados.

---

## 2. Nota do portfólio

**7,5 / 10**

- Conteúdo: 8,5. Casos com problema, decisão e resultado, números concretos (2 a 4 semanas virando 2 posts por semana; 840 testes, piso de 90% de cobertura; 3M+ tags), depoimentos com nome e cargo, bilíngue de verdade.
- Conceito e identidade: 8. A direção é coerente e o próprio site é prova do frog-ui.
- Interação do "computador": 6. A metáfora está desenhada, mas pouco dela funciona (janelas não arrastam, não focam, não fecham; ícones são todos iguais; o terminal conhece poucos comandos).
- Mobile: 7. Empilha bem e lê bem, mas perde quase toda a metáfora e a taskbar esconde a aba ativa.

---

## 3. Parece usar um computador antigo?

**Em parte.** Hoje parece mais "tema escuro de terminal com janelas" do que "um sistema operacional que eu estou usando". Os elementos estão lá (desktop com ícones, janelas com barra de título, taskbar com botões por tela, botão Iniciar, terminal que aceita comandos), mas quase todos são decorativos:

- **Janelas não se comportam como janelas.** Tentei arrastar pela barra de título: nada se move. Os três pontos são `aria-hidden` e não fecham, minimizam nem maximizam. Clicar numa janela não a traz para frente. Na home o terminal cobre o canto da janela whoami.txt e não há como reorganizar.
- **Metáfora misturada.** Bolinhas de semáforo do macOS moderno + taskbar e botão Iniciar estilo Windows 95 + shell Unix. O "antigo" fica diluído; os semáforos em especial puxam para 2020, não para 1995.
- **Ícones do desktop são cinco retângulos verdes idênticos.** Sem glifo (pasta, documento, envelope), o olho não distingue "work" de "contact". O estado selecionado (rótulo em verde) é bom e muito retrô.
- **Menu Iniciar é um dropdown genérico**: Home, Work, Projects, About, Português. Sem ícones, sem faixa lateral, sem Contato/GitHub, sem o "Desligar" que todo mundo tenta clicar.
- **Terminal funciona e é o ponto alto**: `help`, `ls work`, `ls projects`, `open onofre` (navega), `pt`, `en`, `whoami` (vai para About). Mas `contact`, `email`, `cat about.txt` e `sudo hire` respondem "command not found". Exatamente os comandos que um tech lead curioso digita primeiro.
- **Taskbar como lista de telas** é uma ótima tradução de "seções" para "programas abertos" e funciona (clique leva à tela, aba ativa marcada, Home/End/setas/espaço navegam). Falta o relógio na bandeja, que é o detalhe que mais "vende" um desktop.

### Ajuda ou atrapalha, por persona

**Recrutador técnico internacional.** Ajuda na memória: daqui a uma semana ele lembra "o cara do desktop verde com o sapo". Atrapalha em três pontos: (1) os rótulos principais são nomes de arquivo e slugs (`onofre-ai-sales-agent.md`, `properties: cheesecake-labs-payload-mcp`), que ele precisa traduzir; (2) a rolagem por telas pede vários giros de roda até mudar de tela (seis passos pequenos não saíram do whoami.txt), e isso parece "travado" para quem tem pressa; (3) não acha LinkedIn nem CV, e o Iniciar não oferece contato.

**Tech lead sênior.** Ajuda bastante: o terminal funcional, o frog-ui como design system do próprio site e a profundidade técnica dos casos (state machine com trigger no Postgres, claim de execução único, OIDC com PKCE) criam respeito. Atrapalha quando a metáfora promete e não entrega (janela que não arrasta, comando que não existe) e na leitura longa: no "What I did" do Onofre o texto está fatiado em seis janelas, algumas com rolagem interna, e não há uma leitura linear nem um "próximo caso" no fim.

---

## 4. Memorável vs genérico

**Memorável**
- Nome em fonte pixel verde com brilho: assinatura visual forte e legível.
- Terminal que responde de verdade e navega (`open onofre`).
- O frog-ui aparecendo como banner e o site inteiro feito com ele: a forma prova o conteúdo.
- Títulos de caso escritos como resultado ("An AI sales agent that only acts after a person approves"), muito acima da média.
- Depoimentos como janelas `review: Nome`: bom uso da metáfora.
- Tela de projetos open source com capas reais (frog-devland, Magista, Lycaria) dá cor e personalidade.

**Genérico**
- Paleta "dark + verde neon + mono" é o uniforme de muitos portfólios dev; o que diferencia é o comportamento de SO, que hoje é raso.
- Ícones iguais, Start menu de lista simples e janelas estáticas lembram um layout de cards com moldura, não um desktop.
- Telas de caso só com texto: nenhuma imagem, diagrama ou artefato nas páginas de trabalho profissional.
- Monoespaçada em todo o corpo de texto deixa os parágrafos longos cansativos (hero com 6 linhas em 1440 e 11 linhas em 390).

---

## 5. Mobile (390)

O que funciona:
- Janelas empilham em coluna única com boa margem; tipografia legível; títulos pixel continuam bonitos.
- Taskbar fixa com NILOO_, abas e PT; alvos de 38 px de altura, ok para toque.
- O menu Iniciar abre por toque com itens grandes e confortáveis.
- Sem overflow horizontal na página (scrollWidth = 390).

O que atrapalha:
- **A aba ativa sai da tela.** Na tela "Let's talk" a taskbar continua mostrando "whoami.txt" e "Featured work"; a aba ativa fica escondida à direita. O visitante perde o "onde estou".
- **Ícones do desktop somem** e com eles o único atalho fixo para contato. Sobra a taskbar rolável.
- **Hero longo antes dos botões**: nome, handle, cargo e 11 linhas de parágrafo antes de "Case studies". O e-mail só aparece perto do fim da primeira dobra.
- **Terminal lá embaixo** (y ≈ 1200), depois do banner do frog-ui; em mobile ele é mais curiosidade do que navegação, tudo bem, mas o `ls ~/work` com slugs pesa mais que no desktop.
- A dica "scroll for the next screen" some no mobile, o que é correto, mas a sensação de "telas" também some: vira uma página longa com molduras.

---

## 6. Refinamentos

### A. Refinamentos de layout e interação (sem conteúdo novo), em ordem de impacto

1. **Arrumar o `ls ~/work` da home e torná-lo consistente.** Ordenar por ano decrescente (2026, 2026, 2025, 2024, 2023, 2022, 2022) e mostrar ao lado de cada slug o título humano curto já existente ("AI sales agent", "MCP for marketing"). Hoje a lista inicial tem anos fora de ordem e o comando `ls work` digitado devolve outra ordem (alfabética) e sem anos. Mesma saída nos dois casos.
2. **Fazer as janelas se comportarem como janelas (só desktop, com `prefers-reduced-motion` respeitado).** Mínimo viável: clicar traz para frente (z-index + borda verde de foco, que já existe), arrastar pela barra de título dentro da tela atual, botão fechar minimiza a janela para a taskbar e um clique a restaura. Se não for fazer, trocar os semáforos por um controle visual que não prometa ação. Esse é o maior ganho para o "parece um computador antigo".
3. **Trocar os semáforos do macOS por botões de barra de título retrô** (`_ □ ×` em pixel, quadrados, à direita), alinhados ao Start/taskbar estilo 95. Resolve a metáfora misturada sem mudar a direção.
4. **Ícones do desktop com glifo próprio** em pixel art 32×32 no verde da marca: pasta (work), pasta com estrela (projects), documento (about.txt), gato/polvo ou `{}` (github), envelope (contact). Manter o rótulo selecionado em verde. Opcional: clique simples seleciona, duplo clique abre, e toque único abre no touch.
5. **Terminal: cobrir os comandos que as pessoas digitam.** `contact`/`email` (mostra e-mail com link e copia), `cat about.txt` (resumo de 3 linhas + link), `open frog-ui` e demais projetos, `github`, `sudo hire` com uma resposta bem-humorada ("permission denied: try `contact`"), seta para cima para histórico e Tab para completar. Trocar a caixa verde pesada em volta do input focado por um cursor bloco piscando mais forte. Mostrar uma linha cinza "type `help`" já no carregamento.
6. **Menu Iniciar com cara de Iniciar.** Faixa vertical com "NILOO" em pixel à esquerda, ícones nos itens, adicionar Contact, GitHub, npm e um "Shut down..." que leva para a tela Let's talk ("It's now safe to send an email"). Fechar com Esc já funciona; manter.
7. **Bandeja da taskbar: relógio e status.** Relógio com hora de São Paulo (ex.: `14:32 BRT`) e um indicador verde "open to conversations" que abre a janela Let's talk. Traduz o objetivo do dono para o vocabulário do SO e responde ao recrutador sem texto extra.
8. **Rolagem por telas mais responsiva.** Hoje um gesto curto de roda não avança e vários pequenos acumulam até pular. Avançar com um único gesto ou limiar menor, e trocar a dica "scroll for the next screen" na última tela por "end: back to top ↑". Esconder a dica depois da primeira troca de tela.
9. **Casos: fechar com saída clara.** Na última tela de cada caso, uma janela `next.txt` com o próximo caso e uma janela pequena `lets-talk.txt` com o e-mail. Na taskbar das páginas internas, incluir um botão de volta (`← work` ou `~`) antes do nome do arquivo; hoje só dá para voltar pelo Iniciar ou pelos ícones.
10. **Diagrama a partir do texto que já existe.** No Onofre, uma janela `flow.txt` em ASCII/caixas mostrando `proposed → approved → executing → done | failed` e "model: read + propose / worker: execute after approval". Usa só o conteúdo atual e dá ao tech lead algo para olhar, não só ler.
11. **Ajustar tamanhos de janela ao conteúdo.** Na tela Open source, as janelas de imagem têm uma faixa vazia de cerca de 80 px abaixo da imagem e a janela de texto da esquerda fica com metade vazia. No About, a foto ocupa uma janela que termina no meio da tela, deixando um vazio grande à direita embaixo.
12. **Mobile: manter a aba ativa visível** (scrollIntoView horizontal da aba ativa na taskbar a cada troca de tela) e subir os botões "Case studies / About me" e o e-mail para logo depois do cargo, deixando o parágrafo depois.
13. **PT: traduzir o desktop e corrigir o hero.** Ícones ainda dizem "contact" e "about.txt" (sugestão: "contato", "sobre.txt"). Em PT o cargo quebra em duas linhas e sobra um vão grande antes do parágrafo; reduzir o espaçamento quando o subtítulo quebra.
14. **Rótulos legíveis para recrutador.** Manter o nome de arquivo na barra de título, mas no item da taskbar da primeira tela de um caso usar o nome humano ("Onofre" em vez de `onofre-ai-sales-agent.md`), que também resolve parte do problema de largura no mobile.

### B. Precisa de conteúdo novo

1. **LinkedIn** (desktop, Iniciar, Let's talk, `contact` no terminal). É o primeiro link que o recrutador internacional procura.
2. **CV em PDF** como ícone `resume.pdf` no desktop. Encaixa perfeitamente na metáfora e evita que o recrutador precise montar o currículo a partir das telas.
3. **Imagens ou artefatos dos casos profissionais** (prints anonimizados, diagrama de arquitetura, captura de uma proposta no Slack com dados falsos). Hoje só os projetos pessoais têm imagem.
4. **Resultado de negócio no Onofre.** O "Result" é qualitativo (em produção, usado pelo time). Se houver um número (horas economizadas por semana, propostas por semana, taxa de aprovação), ele vira a manchete do caso.
5. **Foto no About.** A atual é uma selfie de espelho com o celular aparecendo e baixa resolução. Para o público internacional, uma foto simples com fundo neutro (pode receber o mesmo tratamento de scanlines) passa mais profissionalismo.
6. **Uma frase do que significa "open to good conversations"**: consultoria, palestras, troca técnica, colaboração open source? Uma linha na bandeja ou no Let's talk evita que o recrutador presuma "procurando emprego" ou "indisponível".
7. Opcional: um texto técnico (post) sobre o padrão "agente que só propõe, worker que executa". É o tema mais diferenciado do portfólio e renderia ótimo como `essay.md` no desktop.
