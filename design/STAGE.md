# Contrato da navegação de telas

> A ideia mais forte do niloo.dev: rolar troca de tela, como num terminal, em vez de descer uma página comum. Vale em **todas** as páginas (decisão de 2026-12-15).
> Referências: `components/effects/Experience.tsx` (site atual) e `frog-ui/lab/portfolio/components/effects/ScrollStage.tsx` (o mesmo palco refeito com o pacote).

## Revisão depois da v2 (2026-12-15)
- O **passo** é o do site atual (`components/effects/Experience.tsx`): cada tela que cabe ocupa **uma altura de janela** de scroll, fica **centralizada** e, se passar um pouco, **encolhe para caber**; só tela realmente longa rola por dentro (com folga antes e depois).
- Sem trilha de commits, sem pontos, sem prompt fixo no rodapé (poluíam e não ajudavam). A navegação visível vem da própria interface escolhida na nova rodada.

## Estrutura
- A página é um **palco** `sticky` de 100vh dentro de uma **trilha** cuja altura é a soma dos segmentos.
- Cada `<section>` da página vira uma **tela** absoluta no palco. A ordem do HTML é a ordem das telas.
- O cabeçalho fica fixo por cima; a tela começa abaixo dele.
- Cada tela tem um **segmento** de scroll. Tela que cabe: segmento curto (um "degrau"). Tela mais alta que a janela: o conteúdo rola **dentro** da tela durante o segmento, e só depois troca.

## Troca de tela
- Saída: a tela atual "desliga" como tubo CRT (encolhe para uma linha horizontal brilhante e some).
- Entrada: a próxima "liga" (a linha expande na vertical, com um flash breve no centro).
- Tempos de referência do site atual: desliga ~140 ms, intervalo ~70 ms, liga ~230 ms.
- Dentro da tela que liga, os blocos entram com `Reveal`: `glitch` nos títulos, `crt` nos painéis, escalonados (~55 ms, teto ~320 ms). Uma vez por entrada.
- A troca acontece no meio do caminho entre segmentos, com histerese, para não piscar indo e voltando.

## Navegação
- Roda do mouse, trackpad, toque e barra de rolagem: rolagem normal da página; o palco reage.
- **Teclado:** ↓/↑ e PageDown/PageUp vão para a próxima/anterior tela (ou rolam dentro dela, se houver resto); Home/End vão para a primeira/última. Espaço e Shift+Espaço igual a PageDown/PageUp.
- **Hash:** a URL acompanha a tela atual (`#work`), sem empilhar histórico; abrir um link com hash cai direto na tela.
- Links de seção no cabeçalho rolam até o início do segmento da tela.
- `ScrollMeter` mostra o progresso (tela N de M).

## Acessibilidade e fallback
- **Movimento reduzido:** sem tubo e sem glitch; a troca é direta (corte seco). Nada de animação contínua.
- **Sem JS:** as seções ficam empilhadas como um documento comum, todo o texto visível e indexável (requisito de SEO do `career-kb/canais/portfolio/handoff-etapa2.md`).
- Foco do teclado nunca fica numa tela invisível: ao trocar de tela pelo teclado, o foco vai para o título da tela nova (sem rolar).
- Leitor de tela: as seções continuam `<section>` com `<h2>`; o palco não esconde conteúdo do leitor (só usa `visibility` nas telas inativas, que saem da árvore de acessibilidade, e por isso a navegação por título do leitor de tela leva à tela certa).
- 320 px: telas mais altas rolam por dentro; nada é cortado.

## O que cada tela é
Uma tela = uma seção do copy (um `##`). Home: hero, featured work, open source, what people say, stack, let's talk. Páginas internas: um `##` por tela (ex.: no case, The problem, What I did, Result, Stack, Related).

## Tempos medidos (v6, 2026-12-15; substitui os ~440 ms acima)
- Travessia por **rolagem nativa** (barra de rolagem, toque) precisa segurar **60 ms** antes de desligar (histerese, também no movimento reduzido). Movimentos deliberados (gesto de roda, teclado, abas, links) trocam na hora.
- Saída **160 ms** ease-in (tubo CRT); tela que ainda está ligando sai com **corte**, sem esperar a fase de saída.
- Intervalo **~70 ms** (atraso da primeira janela), stagger **55 ms** por janela com teto de **165 ms**.
- Entrada de troca **320 ms**; **560 ms** só na abertura da página (o momento focal).
- Voltar para a tela visível antes da troca não religa nada; voltar até 64 ms depois do desligar religa sem animação.
- **A roda troca a tela por conta própria** (v7): um gesto = uma tela, sem rolagem suave do navegador por baixo; uma pausa de 220 ms encerra o gesto; uma janela longa rola por dentro antes e só troca na borda. Depois de uma saída por corte (paginação rápida), a tela seguinte entra só com opacidade em 120 ms.

## Quando a cena toma a mesa (`devland.3d`, 2026-12-24)
- **Entrada:** o sim no cartão baixa a cena; as janelas só desligam quando o primeiro quadro 3D está pronto. As ilhas entram em 320 ms, entre a barra de menu e a de tarefas.
- **Quem manda:** roda, setas, Espaço, Home/End e rolagem não trocam de tela enquanto ela está ligada. Aba, link, hash e ↑ ↓ da bandeja trocam, e isso fecha a cena.
- **Saída:** × na aba `devland.3d`, Esc (sem cartão aberto), a aba da própria tela, ou o último pedido do sapo, que abre "Technical decisions". Fechada sem trocar de tela, o foco volta para o botão que a ligou.
- **Por baixo:** a tela fica `inert` e invisível. Se a página rolar nesse meio tempo, volta para a tela em que estava.
- **Sem JS, com o não ou sem WebGL:** a janela mostra a imagem e a mesma história em texto. **Movimento reduzido:** corte seco.

### O mapa do Onofre (`onofre.exe`, 2026-12-24)
- **Mesma entrada e saída** da `devland.3d` (`components/desktop/useDeskApp.ts`), sem 3D e sem cartão de permissão: o botão "Ser o Onofre" já é o sim. A saída do fim abre "Result".
- **Um papel só:** a pessoa é o agente do começo ao fim. Ela lê, escreve e propõe; quem aprova é outra pessoa, e o que vem depois acontece sozinho.
- **O mapa:** Slack à esquerda, a caixa do agente no meio, o código e os sistemas de fora à direita, e embaixo o que está fora do alcance dele (banco, pessoa, worker, canal). Tudo que anda passa por uma linha.
- **Setas e Page Up/Down** rolam a caixa em que estão, nunca trocam de tela. Em tela baixa o mapa inteiro rola; no celular as caixas em volta viram etiquetas.
- **Movimento reduzido:** sem bytes; a linha e a caixa acesas contam o caminho.
