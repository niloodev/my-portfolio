# Crítica v4 > portfolio "desktop retrô com janelas"

Revisão às cegas (sem ler as rodadas anteriores), com a lente da skill `interactive-portfolio`: teste dos 30 segundos, vitrine de projetos, o que um portfolio de dev precisa ter e anti-padrões. Dois leitores: uma recrutadora técnica com 30 segundos e um tech lead com 5 minutos.

Como testei: Playwright (Chromium) em 1440x900, 1280x720 e 390x844 (toque emulado), em `/`, `/work`, `/work/onofre-ai-sales-agent`, `/about`, `/projects`, `/projects/frog-ui` e `/pt`. Usei roda do mouse (ticks de 100 px), setas, Home/End, os menus Work e Projects, as abas e as setas da barra de tarefas, o ícone `contact.txt`, o terminal (`help`, `ls work`, `contact`, comando inválido, `open onofre`), arrasto pela barra de título e os botões _ □ ×. Prints em `/tmp/claude-1000/s/451353419862/scratchpad/v4-portfolio/` (`d1440-*`, `d1280-*`, `m390-*`, `i1440-*`).

Nenhum erro de JavaScript no console em nenhuma rota.


## 1. Teste dos 30 segundos (home, 1440x900)

| Pergunta | Nota | Por quê |
|---|---|---|
| Quem é | **Ok** | "EZEQUIEL NILO (niloodev)" é o maior elemento da tela, com cargo logo abaixo, São Paulo e "7+ anos, ex Tech Lead" na primeira frase. Não tem como errar. |
| O que faz | **Ok** (com ressalva) | A linha grande diz só "Senior Fullstack Software Developer", que é genérica. O diferencial ("MCP servers e agentes de IA que agem com segurança em sistemas reais") está na terceira linha de um parágrafo de 6 linhas em fonte mono. Quem lê, entende; quem só olha os títulos, não vê. |
| Melhor trabalho | **Parcial** | A segunda maior janela da home é o banner do frog-ui, um projeto paralelo de design system, e não o trabalho que o posicionamento vende (agentes, MCP). O terminal lista 7 slugs (`onofre-ai-sales-agent`, `okn-news-portals`...) sem um número ou resultado. Os cards fortes ("2 artigos por semana sem esperar dev", "840 testes, 90% de cobertura", "14M de pessoas por mês") só aparecem na tela 2, que pede de 7 a 9 ticks de roda sem nenhum retorno visual. Em 30 segundos a recrutadora pode sair achando que o melhor trabalho é um design system com um sapo. |
| Contato | **Ok** | E-mail com botão de copiar já no hero, link do GitHub, ícone `contact.txt` que leva direto ao `lets-talk.md`, e o comando `contact` no terminal. Nos cases ele some (ver seção 3). |

O banner do frog-ui no hero também bate de frente com o PRODUCT.md ("sem sapo no site"): o logo FROG-UI tem a cara do sapo e é a imagem mais chamativa da primeira tela, e se repete em `/projects` e na tela "Open source".


## 2. Nota: **7,2 / 10**

| Eixo | Nota | Resumo |
|---|---|---|
| Conteúdo | **8,5** | Texto de primeira: fato logo depois da afirmação, números reais, papel claro ("único dev", "papel-chave"), cases com problema > o que fiz > resultado > stack > relacionados, recomendações com nome e cargo. A seção "What I did" do Onofre (dry-run por padrão, orçamento diário, resistência a prompt injection, retry só onde é seguro) é exatamente o que um tech lead quer ler. Perde ponto por não ter nenhum visual de case (só texto) e pelo hero não puxar o melhor resultado. |
| Conceito | **7,5** | O desktop retrô com menu, ícones, barra de tarefas e janelas `.md` é memorável e coerente, e não cai no "template portfolio". Respeita a voz (humor de tempero: `whoami.txt`, `beyond-work.md`). Mas a metáfora às vezes custa leitura: o hero gasta metade da tela num banner e num terminal, e várias telas finais ficam com 3 janelinhas soltas no meio do vazio. |
| Interação de SO | **7,0** | Arrastar, minimizar (vira só a barra de título), maximizar, fechar com "prateleira" para reabrir (`↺ properties`), foco na janela da frente, setas que rolam a janela antes de trocar de tela, Home/End, terminal com `help`, `ls`, `open`, erro amigável ("command not found: foo. Try help."), menus com a lista de cases. Tudo funcionou. Perde pela rolagem morta (7 a 9 ticks sem feedback), pelo encolhimento do desk que leva o texto a 9,5 px em 1280x720, pelo beco sem saída no fim de cada página e pelo maximizar que só amplia o vazio. |
| Mobile | **6,0** | Uma janela por vez, maximizada, com abas em cima. A rolagem por toque é boa: a janela rola até o fim e só então a tela troca. Mas o gesto de rolar pula todas as janelas que não são a primeira: na tela "What people say" só se vê a recomendação do Tiago (as outras 3 ficam em abas que somem à direita), em "Open source" as capturas dos projetos ficam escondidas, e no hero o terminal só aparece se a pessoa tocar na aba. Janelas curtas viram um retângulo grande com 4 linhas em cima (reviews, decisões do case, terminal). |


## 3. A navegação está clara?

**Onde estou.** No desktop, sim: o item do menu fica aceso (Work, Projects, About), a barra de tarefas mostra o caminho (`~ / work / onofre-ai-sales-agent`), a aba da tela ativa e a contagem `2/3`. Dois ruídos: na home o caminho é só `~`, o que não diz nada para quem não usa terminal, e o sufixo `+1`/`+2` nas abas ("Stack +1", "Result +2") parece contador de notificação. Ninguém vai entender que é "mais janelas nesta tela". No mobile o caminho some e o menu vira "Menu", então dentro de um case a única pista é o título da janela.

**Como chego a outra página.** Muito bem resolvido no desktop: menus Work e Projects listam todos os cases e projetos, About é direto, a home tem ícones (`work/`, `projects/`, `about.md`, `github.url`, `contact.txt`) e o terminal abre qualquer case (`open onofre` funcionou). No mobile o menu só tem Home, Work, Projects, About e Português, sem a lista de cases.

**Como chego à próxima tela.** As abas e as setas ↑ ↓ da barra de tarefas são claras, e as setas do teclado também funcionam. Problemas:
- **Rolagem morta.** Cada tela ocupa uma altura de viewport de rolagem. Na roda do mouse foram 8 ticks para sair do hero e 9 para cada tela seguinte em 1440x900 (7 em 1280x720), e nada se mexe até o limite. A primeira reação de quem usa mouse é achar que travou.
- **Nenhuma dica no hero** de que rolar troca de tela. Só o `1/5` e a seta lá embaixo.
- **Beco sem saída no fim.** Na última tela de um case (`Result`) a seta ↓ fica desabilitada e a roda não faz nada. Não tem "próximo case", nem "fale comigo", nem volta para a lista. O `related.md` ajuda, mas aponta para 2 itens escolhidos, não para a sequência.
- **Trocar para PT volta ao topo.** Em `#result` de um case, clicar em `PT` leva para `/pt/...#top`.
- **O número de telas muda com a altura.** `/about` tem 4 telas em 1440x900 e 7 em 1280x720; com a barra de tarefas cheia (7 abas) em 1280 ela já encosta nas setas.


## 4. Telas vazias e janelas com pouca rolagem

**Telas que parecem vazias** (área de janelas sobre a área da tela, 1440x900):

| Tela | Cobertura | O que se vê |
|---|---|---|
| Case Onofre > Result | 36% | Três janelas pequenas (`result.md`, `stack.md`, `related.md`) numa faixa no meio, faixas vazias em cima e embaixo. |
| frog-ui > Technical decisions | 37% | Árvore + uma decisão de 4 linhas numa janela de 900 px. |
| Case Onofre > What I did | 41% | Igual: a janela da decisão tem metade de espaço em branco. |
| Home > Stack | 43% | `stack.md` + `lets-talk.md` centralizados com muito vazio. |
| frog-ui > By the numbers | 43% | Três janelas numa faixa. |
| Home > What people say | 50% | Quatro recomendações curtas espalhadas. |
| `/about` > Beyond work (1280x720) | 38% | Duas janelas de 4 linhas. |

O padrão é claro: a última tela de cada página e as telas de "partes" (árvore + documento) ficam ralas. A tela do hero em 1440x900 também deixa o canto inferior esquerdo inteiro vazio abaixo do `whoami.txt`.

**Janelas com poucas linhas de rolagem:**
- 1440x900: nenhuma. O ajuste de escala do desk resolve, ao custo do tamanho do texto.
- 1280x720: `about.md` rola 85 px (umas 3 linhas) mesmo já encolhido a 80%; `stack.md` em About rola 31 px (1 linha). É o pior caso: a janela parece cortada por um triz.
- **Escala de texto:** em 1280x720 a tela "Featured work" da home é encolhida para 73%, e o texto dos cards chega a **9,5 px** (metadados a 8,8 px). É a tela mais importante para a recrutadora e fica ilegível num notebook comum. `/about` fica a 80% (11,2 px).
- Mobile: rolar dentro da janela é esperado (Featured work tem 1.359 px de rolagem e funciona bem). O problema no mobile é o contrário: janelas curtas maximizadas com 70% de vazio.


## 5. Os 5 refinamentos que não pedem conteúdo novo

1. **Pôr o melhor trabalho na primeira tela.** Trocar a janela `frog-ui-banner.png` do hero por uma janela `featured.md` com os 2 ou 3 cases de IA/MCP já escritos (título + a frase com número, ex.: "Agora publicam 2 artigos por semana sem esperar um dev"). O terminal pode continuar, mas com `ls` mostrando o título curto do menu Work ("AI sales agent in Slack with human approval") em vez do slug. Isso resolve o "Parcial" de melhor trabalho e tira o sapo do hero.

2. **Dar retorno à rolagem e encurtar o passo.** Hoje são 7 a 9 ticks mortos por tela. Duas mudanças baratas: (a) um indicador de carga na aba ativa ou na barra (preenche conforme a rolagem se aproxima da troca, como um tubo CRT esquentando), e (b) reduzir o passo para algo como 0,5 viewport por tela. Somar uma dica discreta no hero, na primeira visita ("role ou ↓ para a próxima tela"), na barra de tarefas.

3. **Nunca encolher o desk abaixo de ~0,9.** Quando o conteúdo não cabe, dividir a tela (Featured work em duas telas de 3 e 4 cards, ou duas colunas com rolagem interna) em vez de levar o texto a 9,5 px. No mesmo ajuste, eliminar as rolagens de 1 a 3 linhas (`about.md` +85 px, `stack.md` +31 px em 1280x720): ou cabe com folga, ou vira outra tela.

4. **Fechar cada página com um próximo passo.** Na última tela de case e projeto: reaproveitar o `lets-talk.md` (já existe na home) ao lado do `related.md`, e habilitar a seta ↓ no fim para "próximo case" na ordem do menu Work. A seta para baixo nunca deveria ficar morta. Junto, preservar a tela ao trocar de idioma (mesmo índice de tela).

5. **Juntar as telas ralas.** Telas finais com 36% a 43% de área: juntar `Result` com `What I did` (a árvore de decisões e o resultado contam a mesma história), juntar `What people say` com `Stack`/`Let's talk` na home, e dar à janela da decisão a altura do seu texto (sem a faixa vazia antes do paginador). No mobile, mostrar as recomendações empilhadas numa única janela rolável em vez de 4 abas que escondem 3 delas.

**Outros ajustes menores, também sem conteúdo novo:**
- Trocar o `+1`/`+2` das abas por um ícone de janelas empilhadas com `title`, ou tirar.
- Home: mostrar `~ niloo.dev` ou `home` no caminho em vez de só `~`.
- Títulos de janela cortados (`ALSO-WOR…`, `VIEWER: EZEQUIEL…`, `EDUCATION-AND-L…`): encurtar o nome do arquivo ou deixar a janela crescer.
- Maximizar uma janela de 5 linhas só mostra vazio; desabilitar □ quando o conteúdo já cabe, ou ampliar a fonte ao maximizar (modo leitura).
- Mobile: listar os cases no menu (como no desktop) e mostrar o caminho em algum lugar; a fileira de abas precisa de um fade ou seta indicando que tem mais à direita.
- Mobile: o terminal maximizado deixa 60% da tela vazia; deixe-o com a altura do conteúdo ou junte-o ao `whoami.txt`.


## 6. O que precisaria de conteúdo novo

- **Um visual por case.** Hoje nenhum case tem imagem; o tech lead lê 3 telas de texto. Um diagrama limpo (ex.: no Onofre, "modelo lê e propõe > proposta no Slack > pessoa aprova > worker determinístico executa") não expõe regra de cliente e vale mais que um parágrafo.
- **Um trecho de código** por case de IA (o gate de aprovação, a checagem de orçamento), como janela `approve.ts`. É o "technical showcase" que a skill pede e combina com a metáfora de arquivos.
- **Links verificáveis por case**: repositório, pacote ou demo quando existir (Onofre e o MCP da Cheesecake são privados; pelo menos linkar o `bootstrap-architecture-atomic` e o template mencionados).
- **Uma frase de diferencial na linha grande do hero** (abaixo do cargo), algo do career-kb no tom de "MCP servers e agentes de IA com uma pessoa no controle". Hoje o cargo grande é genérico.
- **LinkedIn** quando voltar, e talvez um CV em PDF para recrutadora que precisa anexar algo.
- **Foto**: a atual é uma selfie de elevador com celular na mão; para um sênior que quer visibilidade internacional, uma foto mais neutra ajuda.
- **Disponibilidade e fuso** ("aberto a conversas, remoto, UTC-3") no `lets-talk.md`, para quem é de fora.
- **Um número de resultado no Onofre** além de "uma semana e em produção" (ex.: quantas horas por semana o time deixou de gastar), se puder ser dito.


## Resumo para quem vai decidir

O conteúdo é o ponto mais forte do site e a metáfora de desktop é memorável e bem executada no desktop: tudo que se espera de um SO funciona. O que derruba a nota são três coisas que não pedem texto novo: o melhor trabalho não está no hero (o banner do frog-ui ocupa esse lugar), a rolagem tem 7 a 9 ticks mortos por tela e a página termina num beco sem saída, e em 1280x720 a tela principal de trabalhos encolhe até 9,5 px. No mobile o gesto de rolar esconde a maior parte das janelas secundárias, inclusive 3 das 4 recomendações da home.
