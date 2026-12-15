# v6: crítica impeccable (impeccable-finish-reviewer)

> Disposição: **fix**. Seed confirmado. Evidência: `.impeccable/review/*.png` (v6); visuais sem captura revisados pelo código. Registro do pai.

## Notas
- **Design Health Score: 30/40** (igual à v5). Reconhecimento segue 2 (abas).
- **Específico.** O fluxo com o portão humano aceso e o 78 > 98 só poderiam ser deste portfólio. Risco de genérico: `numbers.csv` e mesas com metade de baixo vazia.
- **Verdade:** todos os números conferem com o `source` de `visuals.js`; nenhum inventado.

## Os visuais
- **Funcionam como prova e como arquivos de um computador antigo:** fluxos (`approval.svg`, `publish.svg`) e medidores (`pagespeed.csv`, `budgets.csv`).
- **Não funcionam:** `numbers.csv` em `StatTile` lê como painel de KPI de SaaS (cartões dentro de janela, número grande + rótulo); rótulos com mais de 3 palavras em Silkscreen.
- **Forma errada:** "coverage floor" como medidor (um piso não é medida); Cheesecake "2-4 semanas" × "2 + 1-2 por semana" lado a lado (unidades diferentes).
- **Tiles sem valor de prova:** Lycaria "3"/"4", magista "AA", blocari "2", vee "0".

## Status da v5
Resolvidos: terminal, títulos de janela, celular com abas presas, sobreposição (por decisão). Parciais: featured/ (no 1440 o terminal cobre o link), metade de baixo vazia (Result, reviews). Não resolvidos: abas truncadas, vazio interno do documento do paginador.

## Correções
1. **P1** `numbers.csv` vira relatório de arquivo: linhas `rótulo .... valor` (rótulo mono, valor em pixel à direita), um número aceso por arquivo.
2. **P1** Fluxo com caixas de altura igual e sem estouro ("cheesecakelabs.com"); coluna quando a caixa ficaria estreita.
3. **P1** Abas: separar "(n/2)" antes de cortar; não terminar em palavra vazia ("and", "em").
4. **P1** Terminal não pode cobrir o link de featured/ no 1440; featured com duas entradas.
5. **P1** Abaixo de 1024: menu de telas no lugar das abas; sem caminho cortado.
6. **P2** Forma a serviço do dado: piso de cobertura como texto; antes/hoje da Cheesecake como texto; cortar tiles fracos; Silkscreen só de 1 a 3 palavras.
7. **P2** Metade de baixo vazia: números sob o resultado; degrau proporcional à sobra; reviews em cascata diagonal.
8. **P3** 98 em 20 segmentos lê como ~95 (mais segmentos ou contínuo); "~840" em VT323 lê "≈"; texto dos budgets em `text-strong`; altura do documento pela maior página; contraste do número sobre `--frog-series-*`.

## Teto
Rodapé com a origem do dado (`source`) em cada janela de visual; conectores como fio de 1 px; `cat numbers.csv` num terminal; `Kbd` para ↑ ↓.

## Manter
Passo humano aceso, antes neutro e depois aceso na mesma escala, barras de fósforo, cada visual como arquivo, só números do copy, hierarquia menu/telas, stage step, pasta + documento, terminal com "type help", frog-ui só em Projects.
