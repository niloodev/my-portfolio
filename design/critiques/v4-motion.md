# v4: revisão de movimento (impeccable-motion-reviewer)

> Disposição: **fix**. Evidência: `.impeccable/review/motion/` (16 cenários, normal e reduzido). O revisor não escreve arquivos; registro do pai.

## Resolvidos da v3 (com prova)
Aba e hash no commit; saída cabe nos 160 ms; resto do gesto fica na página e a janela nova abre no topo; teclado rola dentro primeiro; foco no título visível; teto do stagger; carga com hash. Gestor de janelas: arrasto com raise, shade e close sem relayout, prateleira, reset invisível e completo ao voltar.

## Abertos
1. **Interrupção pisca** (regressão): no jitter e na paginação rápida a tela desliga, religa e desliga (stage-jitter 01 a 03, stage-tall-keys 04 a 10). O `crt-out` sempre parte de 100%, e cada cruzamento de 6 px comita.
2. **Voltar para a tela visível ainda repete o power-on** (~700 ms por um overshoot de 40 px; stage-jitter-back 02 a 07).
3. **Troca longa:** ~830 ms (1 janela) a ~1000 ms (5 janelas), contra ~440 ms do STAGE.md.
4. **Um gesto pode gastar o segmento da tela nova** (stage-tall: pousa a 18 px da próxima fronteira).
5. Evidência: frames deslocados pela captura (menubar fora do topo); recapturar com validação.

## Correções propostas
1. O cruzamento só desliga se segurar 60 ms; saída em curso não reinicia; tela cuja entrada não terminou sai com corte (`data-settled`).
2. Voltar durante o bloom (< 64 ms) religa sem `crt-in` (`data-resume`).
3. Entrada de troca em ~320 ms, stagger `70 + min(order * 55, 165)`; 560 ms só no power-on da carga.
4. Um gesto, uma tela: o resto do gesto é absorvido e o pouso fica na borda certa do segmento.
5. Captura: esperar menubar em `top === 0`, validar aba do pixel contra o relatório, filmstrip, novos cenários (hashchange interno, fling longo, paginação rápida no reduzido).

Menores: o × do banner reaberto fica sob o ponteiro (hover vermelho); ao fechar uma janela o foco cai no BODY.

## Movimento reduzido
Ok: nenhum evento de animação, corte seco com aba, contador e foco; arrasto direto preservado.

## Manter
Aba e hash no commit, `replaceState`, saída 160 ms ease-in com fase "linha", overshoot CRT, gesto fora da janela nova, teclado rolando dentro antes de trocar, foco só na fase on, telas inativas com `visibility: hidden`, o gestor de janelas inteiro, corte seco no reduzido.
