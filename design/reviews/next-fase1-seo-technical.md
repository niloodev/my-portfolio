# SEO técnico, sitemap e hreflang > next fase 1

Auditoria feita em 2026-12-15 sobre o build de produção local (`http://localhost:3100`), com as skills `seo-technical`, `seo-sitemap` e `seo-hreflang`. URLs `https://www.niloo.dev/<path>` foram mapeadas para `http://localhost:3100/<path>`. Nenhum código foi alterado.

Limites da auditoria:
- Os scripts empacotados das skills (`claude-seo`: `sitemap_discovery.py`, `transport_check.py`, `render_page.py`) não estão instalados nesta máquina, então foram pulados. Tudo abaixo vem de `curl` + parse do HTML bruto (sem JS), que é justamente o que o spec exige.
- TLS, HSTS, redirects apex > www e http > https só existem no deploy: ficam como itens de pré-lançamento.
- Core Web Vitals e dados de campo: fora do escopo (pedido).

## O que passou (spec atendido)

| Requisito | Resultado |
|---|---|
| 36 páginas respondem 200 | 36/36, HTML prerenderizado (`x-nextjs-prerender: 1`) |
| Sem barra final | `/about/`, `/pt/`, `/pt/work/veloe-flutter-app/`, `/sitemap.xml/` > 308 para a versão sem barra, 1 salto. Nenhum link interno, canonical, hreflang, og:url ou `<loc>` com barra final |
| Canonical autorreferente por idioma | 36/36 exatos (`/pt/...` aponta para `/pt/...`, nunca para EN) |
| hreflang en, pt-BR, x-default (= EN), recíproco | 36/36 com o conjunto exato e idêntico entre os pares; códigos válidos (ISO 639-1 + ISO 3166-1) |
| `<html lang>` no servidor | `en` nas 18 EN, `pt-BR` nas 18 PT |
| Texto no HTML do servidor | 300 a 1.435 palavras por página no HTML bruto; 1 `<h1>` por página; JSON-LD válido em todas |
| Sem meta keywords, sem meta robots nas páginas | Nenhuma ocorrência |
| Sitemap | 36 URLs, `xmlns:xhtml` + 3 `xhtml:link` por URL (inclui a própria), sem `changefreq`/`priority`, só HTTPS, só URLs canônicas e 200 |
| lastmod real | Vem do `git log -1 --format=%cs` da cópia no career-kb; as 36 marcam `2026-12-15` porque toda a cópia foi commitada hoje (confirmado no career-kb), então é verdadeiro |
| robots.txt | Tudo aberto, `User-agent: *` + grupo explícito com 16 bots de IA, `Content-Signal: search=yes, ai-input=yes, ai-train=yes` nos dois grupos, `Sitemap:` absoluto no host canônico |
| Sem redirect por idioma/IP | `Accept-Language: pt-BR`, `de`, `en-US` e cabeçalhos de país BR em `/` e `/pt` > sempre 200 sem redirect; Googlebot UA > 200 |
| OG images | 36/36 `og:image` = `twitter:image`, 200, `image/png`, 1200x630, por idioma (`/og/pt/...` nas PT) |
| 404 | URLs inexistentes (`/en`, `/About`, `/pt/nao-existe`, `/og/en/nope.png`) > 404 real com `noindex` |

## Critical

Nenhum.

## High

### H1. Nenhum link rastreável entre as versões de idioma
- **URLs:** todas as 36. Ex.: `/work/veloe-flutter-app` e `/pt/work/veloe-flutter-app`.
- **Evidência:** os `<a href>` internos de `/` são só EN (`/work`, `/about`, `/projects/...`, `mailto:`); os de `/pt` são só PT. Nenhuma página EN linka para `/pt*` e nenhuma PT linka para a EN. Única exceção: a 404 global (`<Button href="/pt" ... hrefLang="pt-BR">Em português</Button>`). O cluster PT inteiro só é descoberto por `sitemap.xml` e `<link rel="alternate" hreflang>`.
- **Impacto:** hreflang é dica, não diretiva; sem link no HTML o PT não recebe sinal interno nenhum do EN (e vice-versa), e o usuário não tem como trocar de idioma.
- **Correção:** renderizar no servidor, em `RootShell` (ou no header do layout de cada idioma), um seletor com `<a>` de verdade para o par da página atual, usando o mesmo `alternates(page)`:
  ```tsx
  <a href="/pt/work/veloe-flutter-app" hrefLang="pt-BR" lang="pt-BR">Português</a>
  <a href="/work/veloe-flutter-app" hrefLang="en" lang="en">English</a>
  ```
  Quando a UI de "desktop com janelas" entrar, o seletor tem que continuar sendo `<a href>` no HTML do servidor, não um botão que só troca estado no cliente.

### H2. Migração de host apex > www (pré-lançamento, não verificável local)
- **URLs:** `https://niloo.dev/*` (site antigo) > `https://www.niloo.dev/*`.
- **Evidência:** no HEAD atual, `lib/content.ts` tem `url: "https://niloo.dev"` e `app/layout.tsx` tem `alternates: { canonical: "/" }`, ou seja, o Google hoje indexa o apex. O site novo declara `SITE.url = "https://www.niloo.dev"` em canonical, hreflang, sitemap, robots e og:url.
- **Impacto:** se o apex continuar servindo 200 depois do deploy, há dois hosts com o mesmo conteúdo e os sinais do apex não passam para o www.
- **Correção:** no provedor (domínio na Vercel ou similar), configurar `niloo.dev` > `https://www.niloo.dev` com 301/308 preservando o path, em 1 salto (incluindo `http://niloo.dev/x` > `https://www.niloo.dev/x`, sem passar por `https://niloo.dev`). No dia do deploy: conferir com `curl -sI http://niloo.dev/about`, enviar `https://www.niloo.dev/sitemap.xml` no Search Console (propriedade de domínio) e no Bing Webmaster Tools.

## Medium

### M1. Páginas de case/projeto quase sem navegação interna; BreadcrumbList sem breadcrumb visível
- **URLs:** os 28 cases/projetos. Ex.: `/work/veloe-flutter-app`.
- **Evidência:** os únicos links internos de `/work/veloe-flutter-app` são `['/work/alelo-pede-pronto-micro-frontend', '/about']`; o body tem `main` e `header`, mas sem `nav`, sem link para `/`, `/work` ou `/projects`. O JSON-LD da mesma página declara `BreadcrumbList` (Home > Work > Veloe) que não aparece no HTML.
- **Impacto:** a home linka as 18 EN (profundidade máx. 2, ok), mas os detalhes são becos sem saída; e as diretrizes gerais de dados estruturados pedem que o markup represente conteúdo visível.
- **Correção:** ainda que o layout seja provisório, incluir no HTML do servidor um `<nav>` mínimo (Home, Work, Projects, About, idioma) e um breadcrumb visível com os mesmos itens do `BreadcrumbList` (ex.: `<nav aria-label="breadcrumb"><a href="/">Home</a> > <a href="/work">Work</a> > Veloe</nav>`). Na UI de janelas, manter esses links como `<a href>` renderizados no servidor.

## Low

### L1. Sem `/favicon.ico` e sem `apple-touch-icon`
- **Evidência:** `/favicon.ico` > 404, `/apple-touch-icon.png` > 404; o head só tem `<link rel="icon" href="/icon.svg?..." type="image/svg+xml"/>` (os antigos `app/favicon.ico`, `app/apple-icon.png` e `app/icon.png` foram apagados).
- **Correção:** devolver `app/favicon.ico` (48x48 ou múltiplo de 48) e `app/apple-icon.png` (180x180). Alguns crawlers e clientes ainda pedem `/favicon.ico` direto.

### L2. Sem cabeçalhos de segurança e `X-Powered-By` exposto
- **Evidência:** resposta de `/`: `X-Powered-By: Next.js`, sem `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`/`frame-ancestors` (HSTS depende do host).
- **Correção:** `poweredByHeader: false` e `headers()` no `next.config.ts` com `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Content-Security-Policy: frame-ancestors 'none'` (CSP completa depois da UI de janelas) e `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` se o host não mandar. Não é fator de ranking; é confiança e higiene.

### L3. Variantes RSC (`?_rsc=`) respondem 200 sem noindex
- **Evidência:** `GET /about?_rsc=abc12` com `RSC: 1` > `200`, `Content-Type: text/x-component`, sem `X-Robots-Tag`.
- **Correção:** opcional; se aparecerem URLs `?_rsc=` em "Páginas" do Search Console, adicionar em `headers()` uma regra `has: [{ type: "query", key: "_rsc" }]` com `X-Robots-Tag: noindex`.

### L4. 404 com dois `meta robots`
- **Evidência:** `/nao-existe` traz `<meta name="robots" content="noindex"/>` e `<meta name="robots" content="noindex, follow"/>` (o primeiro vem do Next, o segundo de `robots: { index: false, follow: true }` em `app/global-not-found.tsx`).
- **Correção:** inofensivo (ambos noindex). Para limpar, remover o `robots` do metadata da 404 e deixar só o do Next.

### L5. lastmod e datePublished uniformes
- **Evidência:** as 36 `<lastmod>2026-12-15</lastmod>`; JSON-LD de todos os cases/projetos com `datePublished` e `dateModified` = `2026-12-15`, e a data visível "December 15, 2026" no byline.
- **Correção:** hoje é verdade (cópia commitada hoje). Cuidar para que (a) `published` no frontmatter seja a data real de lançamento se o deploy for depois, e (b) commits de ajuste em massa na cópia (typo, formatação) não marquem as 36 como alteradas, porque o Google só confia em lastmod que se mostra consistente.

### L6. IndexNow ausente (opcional)
- **Correção:** para Bing/Yandex, publicar a chave em `/<key>.txt` e enviar as 36 URLs no deploy. Não afeta Google.

## Notas
- `/about?x=1` responde 200 com canonical `https://www.niloo.dev/about`: ok.
- `/pt/nao-existe` cai na 404 global em EN (`<html lang="en">`), mas ela tem link "Em português" para `/pt`: aceitável.
- `robots.txt` tem `cache-control: s-maxage=31536000`: ok na Vercel (cada deploy invalida), só lembrar se mudar de host.
- HTML maior: `/pt/about` com 100 KB (texto duplicado no payload RSC), bem abaixo do limite de 2 MB do Googlebot.
