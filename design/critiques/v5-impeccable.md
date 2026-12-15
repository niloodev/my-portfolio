# v5: crítica impeccable (impeccable-finish-reviewer)

> Disposição: **fix**. Seed confirmado. Evidência: `.impeccable/review/*.png` (v5). Registro do pai.

## Notas
- **Design Health Score: 30/40** (v4: 29; v3: 28). Consistência subiu para 3; Reconhecimento segue 2 (abas truncadas).
- **Específico.** Risco de genérico: mesas de texto curto com metade de baixo vazia.
- **Computador antigo:** sim em home, open source, work, abertura de case, pasta + documento, projects, frog-ui, about. Parcial em reviews, home-end, okn e onofre-result (metade de baixo vazia). Celular parece app com abas.
- **Decisão "frog-ui só em Projects": cumprida.**

## Status da v4
Resolvidos: celular (altura do conteúdo, nome da página), banner do frog-ui, conformidade frog-ui, "type help", DESIGN.md. Parciais: mesas (agora vazias embaixo), sobreposição entre colunas (anulada pelo gap), abas (juntam títulos mas truncam), títulos curtos (ainda alguns cortados).

## Correções
1. **P1 Abas truncadas:** `max-width: none` em ≥ 1024; rótulo com títulos encurtados por palavra (~18 caracteres); menu de telas a partir de ~900 px.
2. **P1 Sobreposição entre colunas não acontece:** `margin-left: calc(-1 * (var(--gap) + var(--overlap)))` e `z-index` crescente por coluna.
3. **P1 Terminal corta a linha do comando:** altura em linhas inteiras ou seed menor.
4. **P1 featured/ some (720) ou repete a tela 2 (1440):** sempre as duas entradas, compactas (título + meta); terminal sob o whoami invadindo a coluna de featured.
5. **P2 Metade de baixo vazia:** degrau da cascata proporcional à sobra; reviews em cascata; About com Properties ao lado da foto.
6. **P2 Títulos ainda cortados:** limite de ~16 caracteres no `shortName`.
7. **P2 Celular com três camadas:** a faixa de janelas vira abas presas à janela; contato acima da dobra no hero do celular.
8. **P3 Documento do paginador com vazio interno:** altura da maior página, com teto.

## Teto
Rodapé de status nas janelas, `Kbd` para ↑ ↓, Let's talk com terminal, cascata diagonal nas mesas de texto curto.

## Manter
Hero aceso, menu ativo, barra de telas com caminho e N/M, pasta + documento, visualizadores, → próximo case, "type help", frog-ui como único vocabulário, paridade EN/PT.
