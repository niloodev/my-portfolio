# v3: crítica impeccable (impeccable-finish-reviewer)

> Disposição: **fix**. Direção aprovada; achados de refino. Seed confirmado: `seed:f589f82c3b1a51f3` (gravar sem espaço). Evidência: `.impeccable/review/*.png`, `design/rounds/v3/start-menu-1440.png` e `terminal-1440.png`.

## Notas
- **Design Health Score: 28/40** (Status 3, Mundo real 3, Controle 2, Consistência 2, Prevenção 3, Reconhecimento 3, Flexibilidade 3, Estética 3, Recuperação 3, Ajuda 3).
- **Especificidade: específico.** "Só poderia ser o niloodev." O risco de genérico está nas telas internas.
- **Sensação de computador antigo:** "interface na entrada, página no resto". A primeira tela entrega; da segunda em diante vira apresentação de cartões com barra de título. No celular, o desktop não existe (coluna empilhada = o scroll genérico que a v2 recusou).

## Fidelidade ao esboço (primeira tela)
Match: whoami aceso, visualizador, terminal sobreposto, fundo. Contra o esboço: ícones como caixas idênticas; cursor do título quebrando linha (buraco no PT 1440 e no 390); terminal sem convite a digitar; ordem de anos do `ls` errada; botão NILOO_ em Silkscreen minúsculo em vez de VT323 aceso; abas misturando nome de arquivo e títulos.

## Telas seguintes
- Featured work e Let's talk: janela única, com 40% e 75% de vazio.
- What I did e Reviews: grade de janelas iguais (cartões com moldura); títulos de janela truncados; corte de texto sem sinal de rolagem.
- Projects: a mais "área de trabalho"; recorte das imagens inconsistente.
- Case/projeto: doc + propriedades lado a lado, sem sobreposição nem profundidade.

## Conformidade frog-ui
Ok: tokens, Window, Terminal, Button, Link, DescriptionList, Reveal, Scanlines. Fora: ícones em CSS (o pacote tem `Icon` e `tracePixels`), raios literais de 2px, aba ativa com faixa num lado só, abas sem material de tecla (o Start usa tecla).

## Correções (por impacto)
1. **P0 Teclado e rolagem interna:** ↓/PageDown/Espaço rolam primeiro a janela da frente (ou a focada) se ainda houver resto; só depois trocam de tela. `tabIndex=0` + `aria-label` nos corpos que rolam.
2. **P1 Telas internas como gerenciador de janelas:** What I did e Reviews viram uma janela de pasta (itens como arquivos) + uma janela de documento aberta com o item da frente, em cascata e sobreposta; Featured work como pasta na largura da medida + propriedades/visualizador do selecionado; Let's talk acompanhada de um terminal. Posição por cascata (tamanhos diferentes, uma janela na frente), não grade centralizada.
3. **P1 Celular e tablet:** em ≤ 860 px, a janela da frente maximizada; as outras viram abas ou itens do Iniciar; barra com Iniciar, tarefa atual e ‹ ›. No 768, ícones numa linha no topo.
4. **P1 Ícones de verdade** com `Icon`/`tracePixels`: pasta, documento, terminal, envelope.
5. **P1 Barra de tarefas:** abas com material de tecla, a ativa afundada 2px em `surface-well`, sem faixa; rótulos como nomes de arquivo minúsculos; Iniciar com `Logo`/VT323 aceso.
6. **P1 Cursor do título** sem quebrar linha (span `nowrap` com a última palavra).
7. **P2 Terminal estável e convidativo:** altura fixa; janelas da home sem `align-content: center` (não pular ao digitar); uma função de listagem só, por ano de início decrescente; placeholder "help".
8. **P2 Acabamento:** visualizador sem faixa à direita e com recorte consistente; janelas longas com rodapé de status (contagem e dica de rolagem).

## Teto do mundo (não usado)
Rodapé de status da `Window`; tecla afundada para a aba ativa; `Kbd` na dica da bandeja; `Logo` no Iniciar; arrastar janelas pela barra de título (≥ 1024 px, voltam ao trocar de tela); relógio de São Paulo na bandeja. Polimento: ícones todos em inglês ou todos traduzidos; about.txt abre about.md (unificar); semáforo sem função (minimizar ou `dots: false`); foco do terminal como cursor + borda acesa, não halo de formulário. Não recomenda `BootScreen` (segundo efeito forte).

## Manter
A primeira tela (whoami aceso, visualizador, terminal vivo sobreposto), a troca CRT e o frog-ui como único vocabulário.
