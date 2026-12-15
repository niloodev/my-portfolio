# v7: crítica impeccable (impeccable-finish-reviewer)

> Disposição: **fix**. **Design Health Score 32/40** (v6: 30). Específico. Registro do pai.

## Status da v6
Resolvidos: `numbers.csv` como relatório (um valor aceso), fluxo com caixas iguais e rótulos que quebram, abas legíveis ("(1/2)", sem palavra vazia, sem repetição), terminal sem cobrir o featured/, menu de telas abaixo de 1024, forma a serviço do dado (piso como texto, tiles fracos fora), "~840".
Não resolvidos: metade de baixo vazia em 1440 (home-end, reviews, okn, onofre-result); 98 em 20 segmentos lê como ~95; vazio interno do paginador no celular.

## Regressões
Primeira caixa do fluxo mais larga (o conector mora no passo seguinte); lista de what-i-did cortada sob o documento no 768; viúvas nos títulos do featured/; PT: janela "featured/" sem tradução e aba "Trabalhos" × menu "Cases"; "(1/2)" dentro do h2.

## Correções
1. P2 Degrau da cascata pela sobra real da tela; reviews em cascata diagonal; lets-talk ancorado embaixo.
2. P2 Sem sobreposição pasta + documento abaixo de 1024.
3. P2 Documento do paginador com altura do conteúdo abaixo de 1024.
4. P3 Passos do fluxo em grade, conector no vão.
5. P3 PageSpeed com 50 segmentos ou barra contínua.
6. P3 `text-wrap: pretty` nos títulos.
7. P3 PT: `destaques/`, aba alinhada ao menu.
8. P3 "(1/2)" fora do h2.

## Manter
Passo humano aceso, antes neutro e depois aceso, `numbers.csv` com pontilhado, cada visual como arquivo, menu = páginas e barra = telas, stage step, pasta + documento, terminal que imprime, frog-ui só em Projects.
