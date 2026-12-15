# v1: revisão de movimento (impeccable-motion-reviewer)

> Disposição: **recapture**. O revisor não captura frames; esta rodada é leitura estática de `design/prototype/app.js`, `index.html`, `design/STAGE.md` e `components/effects/Experience.tsx`. Os itens são riscos a confirmar com capturas na v2 (`.impeccable/review/motion/<nome>/`).

## Riscos de continuidade (código)
- **(a) Sem histerese:** a troca acontece num limiar único (`starts[i] - lead`), sem a margem e o `committed` do `Experience.tsx`.
- **(b) Duplo disparo:** o `setTimeout` da troca não é cancelado e grava `idx` por closure; A > B > A em menos de 210 ms mostra a tela errada por um instante.
- **(c) Flash invisível:** o `.slot::after` é achatado junto com o slot (`scale(1.18, .004)`); o tube-off não tem linha. A "linha" que sobra é conteúdo escuro comprimido, cinza e não fósforo.
- **(d) Reveal de saída compete com o tube-off:** `shown` vira false na fase "off".
- **(e) Carga com hash anima** (off e on), contra o "cai direto na tela" do STAGE.md.

## Craft
- Tempos ok no papel (off 140 ms ease-in, intervalo 70 ms, on 260 ms com `cubic-bezier(.2,.72,.3,1)`: 470 ms; saída mais curta que a entrada).
- **Material:** tubo e Reveal (`crt` no painel, `glitch` no título) começam no mesmo frame: dois CRTs sobrepostos.
- Em produção o efeito de tubo forte só roda no hero; em toda troca pode cansar em páginas de 6 a 8 telas: medir.
- STAGE.md pede Reveal escalonado por bloco (~55 ms, teto ~320 ms); o protótipo tem só dois Reveals.
- Jank: `update` em todo evento de scroll sem rAF; `getBoundingClientRect` a cada evento; escreve transform de todas as telas sempre.

## Movimento reduzido
Não medido. No código: tubo dentro de `no-preference`, smooth desligado, Reveal com `shown=true`. `REDUCED` lido uma vez só.

## Correções materiais (por impacto)
1. **Foco em tela invisível:** focar o título só quando a troca é efetivada (fase "on" da tela de destino); na carga com hash, não focar.
2. **Histerese + timer único:** margem `GUARD = max(24px, 4% da área útil)`; `clearTimeout` antes de agendar; a troca usa sempre o `activeRef` atual; primeira medida sem animação (resolve o hash na carga).
3. **Reveal depois do tubo:** a tela que sai fica visível durante o tube-off; o Reveal da que entra começa depois de o tubo abrir (glitch ~140 ms, crt ~200 ms).
4. **Linha do tubo fora do elemento escalado:** um elemento `.tube-line` no palco, recriado a cada troca, com keyframe de 470 ms acompanhando off e on.
5. **Scroll handler:** `requestAnimationFrame`; topo da trilha guardado no `measure`; transform só quando muda.
6. **Espaço não pode bloquear botões e links focados.**
7. **Subir para uma tela alta** cai no fim dela (`starts[i-1] + overs[i-1]`), não no topo.
8. **Deriva depois das fontes:** guardar a posição dentro do segmento ativo e restaurar depois do `measure`.

## Evidência pedida para a v2
`stage-wheel`, `stage-keys` (com `document.activeElement`), `stage-tall`, `stage-jitter` (±40 px na divisa em menos de 210 ms), `stage-hash`, trace de scroll, e tudo de novo com `reducedMotion: reduce`.

## Manter
Palco sticky, trilha por segmentos e rolagem interna; off mais curto que on; `replaceState`; corte seco no reduzido; o tubo como momento principal e o Reveal secundário; `visibility` só nos inativos.
