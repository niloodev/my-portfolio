# v5: revisão de movimento (impeccable-motion-reviewer)

> Disposição: **recapture**. Quadros ainda deslocados pela captura (o screenshot sai antes do compositor aplicar a rolagem); veredito por relatório e código. Registro do pai.

## Resolvidos (pelo relatório)
- Interrupção não pisca mais (stage-jitter: um `crt-out`, um `crt-in`).
- Voltar logo não religa (stage-jitter-back: nenhum evento de animação).
- Um gesto, uma tela (stage-tall pousa no início do segmento).
- Troca mais curta: ~567 ms (1 janela) e ~740 ms (5 janelas), contra ~830/1000 na v4.

## Novos
- **A. Saída inconsistente:** `data-settled` usa 795 ms fixos; a entrada de troca termina em ~390 a 555 ms, então saídas nessa faixa viram corte seco em vez de tubo.
- **B. Escuro depois de um corte:** o palco ainda espera 60 + 160 ms; ~240 ms de mesa vazia na paginação rápida.
- **C. Reduzido sem hold:** overshoot troca e destroca em ~135 ms (dois cortes, hash piscando).

## Correções
1. Recaptura válida: esperar `scrollend` + 2 rAF, validar menubar no topo, metadados no relatório, filmstrip; cenários novos (hashchange interno, volta durante o bloom, paginação rápida).
2. `data-settled` com a duração real (janelas visíveis, boot ou troca).
3. Depois de um corte, não esperar a fase de saída (0 ms em vez de 160).
4. Hold de 60 ms também no reduzido; hash e aba só no ponto confirmado.
5. Registrar no STAGE.md a duração atual (saída 160, intervalo 70, entrada 320, stagger até 165) ou encurtar.
6. Foco ao fechar janela: título da janela que vem para a frente ou botão da prateleira.

## Manter
Hold de 60 ms, saída que não reinicia, `data-resume`, um gesto uma tela, saída 160 ms, stagger com teto, 560 ms só no boot, aba e hash no commit, foco no título na fase on, teclado rolando dentro antes de trocar, gestor de janelas, reduzido com corte seco.
