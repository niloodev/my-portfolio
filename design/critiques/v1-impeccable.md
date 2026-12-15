# v1: crítica impeccable (impeccable-finish-reviewer)

> Disposição: **fix**. Evidência: as 21 capturas de `.impeccable/review/` (geradas por `design/prototype/capture.mjs`) e o esboço `design/rounds/decision/gitlog/1440x900.png`. O revisor não escreve arquivos; este é o relatório dele, registrado pelo pai.

## Design Health Score (Nielsen, 0 a 4)
| # | Heurística | Nota | Por quê |
|---|---|---|---|
| 1 | Visibilidade do estado | 3 | Rail acende a tela, medidor N/M, hash na URL; rolagem interna sem pista |
| 2 | Mundo real | 3 | Git log fala com dev; recrutador lê os títulos ao lado dos hashes |
| 3 | Controle e liberdade | 3 | Rail, teclado, hash; replaceState |
| 4 | Consistência | 2 | Abertura das subpáginas sem linha de commit; todas reutilizam o sha do HEAD; título muda de altura entre tela 1 e 2; hash diferente em EN e PT |
| 5 | Prevenção de erro | n/a | Experience sem entrada de dados |
| 6 | Reconhecer em vez de lembrar | 2 | Abaixo de 960 px o rail some |
| 7 | Flexibilidade | 3 | Atalhos completos; Espaço sequestrado em botão focado |
| 8 | Estética minimalista | 3 | Contido; halo do nome vira caixa escura; vazios nas aberturas |
| 9 | Recuperação de erro | n/a | Sem estado de erro no escopo |
| 10 | Ajuda | 2 | Só "↓ to go on", que some no celular e não é clicável |
| | **Total** | **21/32** (≈ 26/40) | |

## Veredito de especificidade
**Específico no mundo, genérico na composição.** O frog-ui é reconhecível (VT323 rosa sobre grafite, links ciano, vinho só no preenchimento, troca CRT) e não tem cara de template. Mas, fora o hero da home, cada tela é "h2 + parágrafo + lista" numa coluna. O "git log" mora em hashes cinza e numa linha de commit que só aparece na home: o enquadramento é fraco demais para ser lembrado.

## Fidelidade ao esboço (gitlog.html)
- Match: topologia (barra, rail, tela, rodapé), nome em VT323 grande, papel, bio com régua, CTAs, fundo, material plano.
- Adaptações citadas: rail como índice de telas (STAGE.md), legendas do rail em mono (regra do Silkscreen), sha sem amarelo (só tokens).
- **Faltando:** linha de commit no hero das subpáginas; linhas `Author:` / `Date:`; o rodapé "next commit" virou "to go on" + "Screen 1/6", com o sha quase invisível.
- **Contra o sistema:** glow parado no nome.

## Conformidade frog-ui
Tokens só `--frog-*`: passa (o único hex é a definição do destaque). Nenhuma classe `.frog-*` interna: passa. Silkscreen 1 a 3 palavras: passa. **Glow: falha** (`.h1__name` com `text-shadow` parado; o sistema só permite em foco, botão primário, item ativo e marca). `text-faint`: passa no limite.

## Teto do mundo (não usado)
Cabeçalho completo de commit em todo hero; `(END)` do paginador; grafo com ramificação (o part-time da Cheesecake como branch paralela); painéis e scanlines do frog-ui no bloco de meta do case; o ↓ como tecla de verdade, clicável.

## Correções (por prioridade)
1. **P0 Acessibilidade do palco:** telas inativas com `visibility:hidden` + `aria-hidden` saem da árvore e do Tab. Trocar por `opacity:0; pointer-events:none`, tirar o `aria-hidden` dos slots e, ao receber foco, ir para a tela do elemento focado.
2. **P1 Cabeçalho de commit em toda página:** `commit <sha>` (com `(HEAD -> main)` só na home), sha próprio por página, `Author:` e `Date:` como chrome; a linha "By · Company · Period · Role · Stack" dos cases vira bloco de cabeçalho (chave dim, valor body).
3. **P1 Tirar o glow do nome.**
4. **P1 Espaço não sequestra botão/link focado.**
5. **P1 Rail no tablet** (até 720 px, mais estreito, sem sha); abaixo disso, um grafo horizontal das telas no rodapé, cada ponto um botão.
6. **P1 Pista de rolagem interna:** rótulo "↓ more in this commit" e máscara de fade embaixo enquanto houver resto.
7. **P2 Todas as telas ancoradas no mesmo topo** (sem centralizar a primeira).
8. **P2 Rodapé como chrome do log:** "next commit", sha em `text-dim`, "1/6" discreto, ↓ como botão que avança (toque).

Outros: vírgula pendurada do "(niloodev)," (P2); sem JS é requisito de produção (P2); hash igual em EN e PT (P3); rótulo do rail "Commits on this page" (P3); `(END)` no fim (P3); ler `--bar/--foot` do CSS (P3).

## Manter
Palco sticky com a troca CRT; o nome em VT323 `accent-text` naquela escala (sem halo); o rail que acende o commit atual e marca os passados; ciano só em link; vinho só em preenchimento.
