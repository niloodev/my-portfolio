# Etapa 3, fase 4: celular, tablet, acessibilidade, performance e movimento

Data: 2026-12-15. Branch `next-v2`.

## Medições
- **Paridade de layout** (`scripts/parity.mjs`, protótipo × Next): rodou em 1440, 1366, 1280, 1100, 1024, 768 e 390, nas rotas de home, About, Work, cases, Projects, projetos e PT.
  - Abas, janelas, escala e transbordo batem com o protótipo.
  - As únicas diferenças são as pedidas: "Quick facts" e "destaques/".
  - Em `/projects` a 768 px a escala ficou 0,916 contra 0,936, porque o copy atualizado depois do protótipo deixou o parágrafo maior.
  - O About em 1024 e 768 tem uma janela com rolagem, igual no protótipo (resíduo já anotado no HANDOFF §8).
- **Paridade de movimento** (`scripts/motion-parity.mjs`): registra quadro a quadro as animações das janelas e as trocas de tela.
  - A roda, o PageDown, a paginação rápida e o ir e voltar saíram iguais: mesmos keyframes, mesmas durações (tolerância de 2 quadros) e mesma sequência de telas.
  - Na abertura, as durações também batem, mas a animação começa mais cedo, porque o HTML já chega do servidor.
  - A primeira medição mostrou a saída do tubo de 40 a 70 ms atrasada. A causa era que cada troca de fase renderizava todas as telas. Com `Screen` memorizado e props resolvidas por tela, a latência ficou igual à do protótipo.
- **Performance de laboratório** (`scripts/perf.mjs`, CPU 4× e rede de celular):

| Viewport | LCP | CLS | TBT |
|---|---|---|---|
| Celular | 1,7 a 1,8 s | 0,057 a 0,062 | 55 a 92 ms |
| Desktop | 1,5 a 1,8 s | 0 a 0,019 | 50 a 130 ms |

  O JS soma uns 220 KB gzip. A maior parte é o React DOM e o runtime do Next. O frog-ui entra com tree-shaking: 32 KB gzip.

## Revisões
| Revisor | Relatório | Critical | High |
|---|---|---|---|
| code-review (high) | conversa | - | nenhum achado importante |
| seo-technical + seo-agentic | `next-fase4-seo-technical-agentic.md` | 0 | 1 |

**Corrigido:**
- **Celular sem JS (High):** a regra de "uma janela por vez" empilhava as janelas. O modo sem JS agora desfaz essa regra no celular e mostra o menu de páginas. Ganhou teste e2e.
- **H2 diferente no cliente (Medium):** no celular, a pasta longa dividida mudava o título para "(1/2)". O H2 agora mantém o título do copy, e o "(1/2)" fica só na aba.
- **Content-Security-Policy (Medium):** entrou uma CSP estática, com tudo da mesma origem. Os scripts inline do Next precisam de `'unsafe-inline'`, porque páginas estáticas não têm nonce. Ganhou teste e2e sem violação no console.

**Registrado, sem mudança:**
- **Menus Work e Projects só com JS (Medium):** o conteúdo do dropdown não vai para o HTML do servidor. Todas as páginas continuam alcançáveis por links do servidor a partir da home: ícones, pastas e Related. Corrigir exigiria mudar o desenho dos menus.
- **Agentes com JS veem só a tela ativa no carregamento (Medium):** é a decisão do layout, aceita no HANDOFF §5. Para agentes há abas `<a href="#secao">`, teclado e o espelho Markdown de cada página.
- **CLS de 0,05 no celular (Low):** vem da barra `.switch`, que só aparece depois da hidratação. Continua abaixo de 0,1.

## Espelho Markdown (pedido do Ezequiel)
- Cada página tem `/<página>.md`: `/index.md`, `/about.md`, `/pt/work/<slug>.md` e assim por diante.
  - É servido como `text/markdown`, com `X-Robots-Tag: noindex, follow` e `Link: rel="canonical"` para a página HTML.
  - É anunciado por `<link rel="alternate" type="text/markdown">`.
  - Os links são absolutos.
- O conteúdo é o copy do career-kb sem as notas.
- O `check:seo` confere as 36 versões.
