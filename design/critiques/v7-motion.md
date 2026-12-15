# v7: revisão de movimento (impeccable-motion-reviewer)

> Disposição: **recapture** (dois quadros contradizem o relatório; veredito pelo log de animação e pelo código). Registro do pai.

## Status da v6
- A (tubo × corte decidido no desligar): **resolvido**.
- C (aba e hash só no ponto confirmado): **resolvido** nos dois modos.
- B (escuro depois do corte): segue resolvido (15 a 22 ms).
- Entrada rápida: **parcial**, durava 305 a 317 ms em vez de 120 ms (especificidade do CSS).
- Estroboscópio na paginação rápida: **não resolvido** (fragmento de 52 ms de crt-in antes do corte).

## Correções
1. Regra da entrada rápida com especificidade maior. **Aplicado na v7.1.**
2. Movimento deliberado (roda, teclado, abas, links) sem o hold de 60 ms; o hold só para rolagem nativa. **Aplicado na v7.1.**
3. Evidência: metadado no mesmo rAF do screenshot e relógio da página por quadro, captura densa (16 a 33 ms), cenário com janela que transborda, filmstrip.

## Nota do pai (v7.1)
Bug relatado pelo Ezequiel: "se scrolla muito rápido buga, fica tocando as animações, a barra embaixo fica doida". Causa: a rolagem suave do navegador seguia animando a página depois do travamento do gesto, cruzando fronteiras e fazendo vai-e-volta. Correção: a roda troca a tela por conta própria (um gesto = uma tela, sem rolagem suave por baixo). Teste com `--enable-smooth-scrolling`, 4 rajadas para baixo e 4 para cima: 4 trocas, 13 saídas e 13 entradas, nenhum vai-e-volta.
