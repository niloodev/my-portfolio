# v3: revisão de movimento (impeccable-motion-reviewer)

> Disposição: **fix**. Evidência: `.impeccable/review/motion/`. O revisor não escreve arquivos; registro do pai.

## Continuidade
- **Passo por gesto: ok** (0,85/1 vh, guarda 6 px, paridade com `Experience.tsx`; sem snap, como na produção).
- **Jitter: ok** (debounce via `clearTimeout`, uma troca só). Risco: voltar para a **mesma** tela repete o power-on inteiro.
- **Saída cortada:** o `crt-out` do frog-ui dura 300 ms, a fase off 160 ms; a tela some no meio. Resultado "cheio > nada > linha".
- **Roda dentro das janelas:** no modo reduzido, a janela nova absorve o resto do gesto e chega rolada (o título fora de vista). O mesmo gesto dá resultados diferentes conforme timing e modo.
- **Cursor fora da janela:** a página avança e pula conteúdo cortado de janelas longas.
- **Aba e hash dessincronizados** por até 160 ms.
- Foco depois da troca: ok. Hash na carga: ok.
- Riscos: telas inativas focáveis com `opacity:0`; sem `hashchange` (o ícone contact não move o palco na home).

## Craft
Saída 160 ms < entrada 560 ms: ok. **Stagger sem teto** (até ~1,2 s numa tela com 6 janelas); a produção limita.

## Movimento reduzido
Ok (corte seco, cursor parado). Defeito: a absorção do gesto pela janela nova.

## Correções
1. Ao trocar de tela, o resto do gesto da roda continua na página (não na janela nova); a tela nova abre no topo das janelas (ou no fim, ao subir).
2. Aba da barra e hash juntos, no commit.
3. A saída do `Reveal` cabe nos 160 ms da fase off.
4. Voltar para a tela que já está visível cancela a saída, sem repetir o power-on.
5. Teclado rola dentro da janela da frente antes de trocar de tela; `hashchange` move o palco.
6. Teto no stagger (`90 + min(order * 70, 210)`).
7. Evidência que falta: rolagem interna real no stage-tall, jitter que volta ao hero, frames sem deslocamento, log de animação.

## Manter
Segmentos e guarda da produção, debounce, o crt-in com overshoot e os 70 ms entre janelas, foco no título só na fase on, `replaceState`, corte seco no reduzido.
