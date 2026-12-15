# Etapa 3, fases 0 a 3: revisões e o que foi feito

Data: 2026-12-15. Branch `next-v2`. As fases 0 a 3 (fonte única, documento e SEO, casca da área de trabalho, mesas e palco) saíram juntas, então as revisões cobriram o diff inteiro.

## Revisores
| Revisor | Relatório | Critical | High |
|---|---|---|---|
| seo-technical + seo-sitemap + seo-hreflang | `next-fase1-seo-technical.md` | 0 | 2 |
| seo-schema + seo-content | `next-fase1-seo-schema-content.md` | 0 | 2 |
| seo-geo + seo-agentic | `next-fase1-seo-geo-agentic.md` | 0 | 3 |
| code-review (high), rodada 1 (documento e SEO) | resultado na conversa | - | 3 important |
| code-review (high), rodada 2 (área de trabalho) | resultado na conversa | - | 4 important |

Os scripts empacotados das skills de SEO (`claude-seo`) não estão instalados nesta máquina. Os revisores checaram com `curl`, parse do HTML sem JS e Playwright + axe sobre o build local.

## O que foi corrigido
- **Navegação e idioma no HTML do servidor** (SEO técnico H1, schema H1, agentic H3).
  - A área de trabalho entrou no lugar do documento provisório.
  - Barra de menu com `<a>` para home, About e o espelho do idioma (`hrefLang` e `lang` no link).
  - Breadcrumb visível na barra de tarefas, igual ao `BreadcrumbList`.
  - Abas das telas como `<a href="#secao">`.
  - Resultado num case: 3 `<nav>` e links para `/`, `/about`, `/work`, o espelho PT e as âncoras.
- **"(opens in a new tab)" em inglês no PT** (schema H2, code-review): o rótulo vem de `ui.newTab` por idioma e passa por toda a renderização inline.
- **CopyField do e-mail sem rótulo** (agentic H1): o campo tem `aria-label`, e o botão diz "Copy email" ou "Copiar e-mail". O axe não acusa violação séria nem crítica em `/`, `/about`, um case e um projeto PT.
- **Nota de produção de várias linhas vazaria** (code-review): o `build-content` remove o bloco inteiro e falha se sobrar 🛠 em qualquer página ou no `llms.txt`.
- **`metaFields` quebrava com quebra de linha** (code-review): o regex passou a usar `[\s\S]*`.
- **Datas dos projetos** (schema M1): as datas da página foram para um nó `ItemPage`, que tem `mainEntity` apontando para o código. O `SoftwareSourceCode` não afirma mais que o código é de 2026.
- **Cabeçalhos e ícones** (SEO técnico L1, L2, L4):
  - sem `X-Powered-By`;
  - com `nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` e HSTS (sem `preload`, que é difícil de desfazer);
  - novo `apple-icon`;
  - um único `meta robots` na 404.
- **Layout antes da primeira pintura** (agentic H2): o palco usa `@media (scripting: enabled)` do frog-ui e o CSS do protótipo. Não depende de uma classe posta pelo JS, então não há salto. Sem JS, `@media (scripting: none)` transforma a mesma página em documento.

### Code-review, rodada 2 (área de trabalho)
- **Hash malformado (`#%`) derrubava a página:** `screenOfHash` agora trata o `URIError` e abre a primeira tela.
- **Link profundo podia abrir a tela errada fora de 1440×900:**
  - o hash da visita não é mais reescrito na primeira passada;
  - quando as mesas se reagrupam para o viewport real, o palco resolve o hash de novo.
- **A roda sobre o terminal trocava de tela:**
  - o palco procura a caixa rolável mais próxima com espaço na direção da roda;
  - menus abertos rolam sozinhos.
- **No celular, nenhuma janela aparecia antes da hidratação:** antes do registro das janelas, a janela `lead` já sai na frente no HTML do servidor.
- Cada um dos quatro ganhou um teste e2e de regressão (19 testes no total).

## Fica para decisão do Ezequiel (mexe no copy ou é opcional)
- **Aberturas sem o nome** (agentic M1): 26 das 28 aberturas de case e projeto não citam "Ezequiel Nilo (niloodev)" antes do byline. É mudança de copy no career-kb.
- **Espelho Markdown das páginas** (agentic M2): é opcional no handoff-etapa2 §5.
- **Byline levando ao /about** (schema M2) e **depoimentos sem fonte verificável** (schema M3).
- **Grafo PT com valores em inglês** (`jobTitle`, `knowsAbout`, `about`) e **`@id` das organizações** (schema L2, L4).
- **`llms.txt`**: há uma frase em primeira pessoa num arquivo em terceira (agentic L1). É mudança de copy.
- **Data `published`**: hoje está 2026-12-15 em todas as páginas. Precisa ser a data real de ir ao ar.
- **Depois do deploy**:
  - redirect do apex para o www;
  - firewall da Vercel não pode bloquear agentes;
  - Search Console e Bing;
  - Lighthouse Agentic Browsing;
  - IndexNow (opcional).

## Verificação
- `npm run content:check`: o JSON bate com o career-kb. O `check-copy.py --pt` dá 0 erros e 0 avisos.
- `npm run check:seo`: 36 páginas, sitemap, robots, `llms.txt` e 36 imagens OG OK, sobre o HTML da área de trabalho.
- `npx vitest run`: 25 testes. Inclui a paridade com o protótipo: `buildScreens`, os visuais, os nomes de abas e janelas e o `packColumns` iguais ao `design/prototype/app.js` nas 36 páginas em 8 tamanhos de mesa.
- `npx playwright test`: 19 testes.
  - teclado e hash;
  - os 4 bugs da v7 (roda rápida, `next.md` fantasma, minimizar e depois maximizar, maximizar a foto);
  - prateleira com foco;
  - pasta de decisões;
  - EN/PT na mesma tela;
  - movimento reduzido;
  - sem JS;
  - axe;
  - hash malformado;
  - link profundo em 1366×768;
  - roda sobre o terminal;
  - janela da frente no HTML do servidor.
- `node scripts/parity.mjs`: capturas lado a lado em 1440, 1366 e 390. Abas, janelas, escala e transbordo são iguais ao protótipo. As únicas diferenças são as pedidas: a janela "Quick facts" e o "destaques/" no PT.
