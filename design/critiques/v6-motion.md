# v6: revisão de movimento (impeccable-motion-reviewer)

> Disposição: **fix**. Captura válida (nenhum quadro `valid:false`, `reducedMotion` correto em todos os pares). Registro do pai.

## Status da v5
- **B (escuro depois de corte): resolvido** (~80 ms, antes ~240 ms).
- **Foco ao fechar: resolvido** (botão da prateleira em foco). **STAGE.md: resolvido.**
- **A (saída inconsistente): parcial.** `exitMs` é decidido no commit, 60 ms antes do desligar; uma tela que assentou durante o hold sai com corte seco (stage-keys 10).
- **C (hold no reduzido): parcial.** O hold existe, mas hash e aba ainda mudam antes da confirmação (stage-jitter 01, win-manage-reduced 08).

## Craft
Saída 140 a 167 ms, intervalo 66 a 84 ms, entrada 317 a 320 ms, stagger com teto de 167 ms, boot 550 ms: dentro do contrato. Ponto fraco: paginação rápida vira estroboscópio de 4 a 5 Hz (fragmento brilhante de 67 ms + escuro).

## Correções
1. Decidir `exitMs` no momento do desligar (dentro do hold), não no commit.
2. Aba e hash só no ponto confirmado, nos dois modos.
3. Depois de uma saída por corte (paginação), a próxima tela liga com uma entrada curta só de opacidade (`data-quick`, 120 ms), sem filtro.
4. Evidência: metadados no mesmo rAF do screenshot, captura densa de uma troca, cenário com janela que realmente transborda, filmstrip.

## Movimento reduzido
Ok: nenhum evento de animação, corte com hold de 60 ms, foco preservado. Pendência: hash antes do corte.

## Manter
Hold de 60 ms, saída 160 ms < entrada 320 ms, 560 ms só no boot, stagger com teto, `data-settled` real, corte sem espera, `data-resume`, um gesto uma tela, foco no título na fase on e na prateleira ao fechar, reduzido com corte seco.
