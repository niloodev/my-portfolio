# v4: crítica impeccable (impeccable-finish-reviewer)

> Disposição: **fix**. Seed confirmado (`seed:f589f82c3b1a51f3`). Evidência: `.impeccable/review/*.png` (v4). O revisor não escreve arquivos; registro do pai.

## Notas
- **Design Health Score: 29/40** (v3: 28). Status 4, Mundo real 3, Controle 3, Consistência 2, Prevenção 3, Reconhecimento 2, Flexibilidade 3, Estética 3, Recuperação 3, Ajuda 3.
- **Especificidade: específico.** O risco de genérico saiu do celular e foi para as mesas internas em fila.
- **Sensação de computador antigo:** sim na maior parte das telas (ganho claro sobre a v3). Ainda leem como "cartões flutuando": onofre-result, okn, home-end e as mesas pasta + documento, centralizadas com ~220 a 240 px vazios em cima e embaixo.
- **Hierarquia:** clara no desktop (menu ativo aceso, caminho, N/M, setas). Falhas: `+N` esconde seções (o contato some atrás de "Stack +1"); no celular o nome da página some; no 768 o caminho corta sem reticências.

## Fidelidade
TYPE, MATERIAL e GROUND: match, exceto títulos de janela longos em Silkscreen. Perdido do esboço: a sobreposição (nenhuma janela da home se sobrepõe na v4).

## Status da v3
Resolvidos: teclado e rolagem interna, ícones, material das abas, cursor do título, celular (estrutura). Parcial: telas internas como gerenciador de janelas. Abertos: convite "help" no terminal, recorte do banner, títulos truncados.

## Correções
1. **P1 Mesas flutuando no meio:** `align-content: start`; pasta no topo e documento em cascata, mais alto.
2. **P1 Fileira de cartões:** larguras desiguais, sobreposição entre colunas em ≥ 1280 px, cascata por índice; terminal sobrepondo o whoami na home.
3. **P1 Rótulos `+N`:** títulos juntos ("Stack · Let's talk"), com a lista completa em `title`/`aria-label`.
4. **P1 Títulos de janela curtos** (Silkscreen 1 a 3 palavras, nada truncado): `shortName()`; o título completo só no cabeçalho de dentro.
5. **P1 Celular:** janela da frente com a altura do conteúdo; máscara e `scrollIntoView` no seletor; nome curto da página na barra de baixo.
6. **P2 Banner do frog-ui** sem corte (contain ou proporção real fora da vitrine).
7. **P2 frog-ui:** tirar `.screen .frog-reveal[data-state="leaving"]`; ícones do pacote no lugar de `▾` e `‹ ›`; reticências no caminho.
8. **P3** Linha "type help" visível no terminal; atualizar "Direção aprovada" no DESIGN.md com a hierarquia da v4.

## Teto
Cascata como composição padrão; rodapé de status nas janelas (Properties, Stack); `Kbd` para ↑↓; Featured work como pasta + propriedades; Let's talk com terminal.

## Manter
Hero aceso, barra de menu como caminho formal e barra de baixo só com telas, pasta + documento com paginador, vitrine de visualizadores, `_ □ ×` com prateleira, CRT por janela, frog-ui como único vocabulário.
