# Fase 1 > auditoria de schema e conteúdo (seo-schema + seo-content)

Data: 2026-12-15. Alvo: build de produção local em http://localhost:3100 (36 URLs do sitemap, EN + PT). @ids e canonicals usam https://www.niloo.dev. Nada de código foi alterado.

## Método e limites

- `seo-schema` e `seo-content` carregadas. Os scripts empacotados (`claude-seo run parse_html.py`) não rodaram: `CLAUDE_PLUGIN_ROOT` está vazio e o runner não existe neste ambiente. No lugar deles: parser próprio em Python (stdlib) sobre o HTML do servidor (sem JS) das 36 páginas, mais `BASE=http://localhost:3100 node scripts/check-seo.mjs` do próprio repo (só leitura) > **passou** ("36 pages, sitemap, robots.txt, llms.txt and 36 OG images OK").
- Rich Results Test e validator.schema.org não rodaram (localhost não é alcançável por eles). Refazer depois do deploy.
- Scores de E-E-A-T e citabilidade abaixo são heurísticas, não sinais internos do Google.

## O que já está certo (não mexer)

- JSON-LD único por página, `@graph` com `@context`, 100% parseável, sem Microdata/RDFa concorrente, sem Review/AggregateRating/FAQPage/HowTo.
- `#website` e `#person` estáveis e compartilhados EN/PT; Person completo só em `/`, `/pt`, `/about`, `/pt/about`; nas demais `author` aponta para `#person` (com `name`/`url`, o que é bom para o Article).
- Tipos por página batem com a spec: home WebSite+Person+WebPage (`about` > Person); `/about` ProfilePage (`mainEntity` > Person) + BreadcrumbList; índices CollectionPage + ItemList (7 itens, mesma ordem do visível) + BreadcrumbList; cases Article com `about`/`mentions`/datas; projetos SoftwareSourceCode, SoftwareApplication com `downloadUrl` só em frog-devland e vee, Lycaria com `hasPart` dos 3 repos.
- `inLanguage` em todos os nós de página batendo com `<html lang>` (en / pt-BR); `headline` = H1 em todos os 14 cases; data do byline ("By"/"Por" + `<time datetime>`) = `datePublished` nas 28 páginas com byline.
- Todas as imagens citadas no schema (foto + 31 OG) respondem 200. Canonical, hreflang (en, pt-BR, x-default) e `article:*` coerentes.
- Hierarquia de headings limpa: 1 H1 por página, nenhum salto de nível, estrutura EN/PT idêntica nas 18 duplas.
- Parágrafos de abertura citáveis: respondem quem/o quê/onde/resultado na primeira frase (ex.: home "I'm Ezequiel Nilo (niloodev), a Senior Fullstack Software Developer based in São Paulo..."; `/about` repete a `description` do Person).

## Critical

Nenhum.

## High

### H1. Sem navegação no HTML do servidor: home órfã, PT sem link, autor pouco alcançável
- URLs: todas. O `<body>` é só `<main>` (0 `<nav>`, 0 `<footer>`).
- Evidência: `/` e `/pt` recebem **0** links internos; nenhuma página linka a versão no outro idioma (PT só é descoberta por sitemap/hreflang); `/work` e `/projects` recebem 2 links (só da home); `/about` recebe 3; os cases linkam só 2 ou 3 páginas "Related" (ex.: `/work/okn-news-portals` > só Nextpress e Cheesecake). O BreadcrumbList do schema não tem trilha visível equivalente.
- Correção: um `<nav>` renderizado no servidor em todas as páginas com `<a href>` reais para Home, About, Work, Projects e o par de idioma (o mesmo URL do hreflang, ex.: `/work/okn-news-portals` <> `/pt/work/okn-news-portals`), mais trilha visível Home > Work > título nos detalhes. Quando entrar a UI de janelas, garantir que esses links continuem no HTML do SSR (não só em handlers de clique).

### H2. "(opens in a new tab)" em inglês nas páginas PT e dentro da frase de abertura
- URLs: as 18 páginas `/pt/*` (ex.: `/pt/work/okn-news-portals`: "Na OKN (opens in a new tab) trabalhei..."); em EN o mesmo texto quebra a primeira frase de todos os cases ("At OKN (opens in a new tab), a tech news site...").
- Evidência: `<span class="frog-sr-only"> (opens in a new tab)</span>` dentro de cada link externo do texto corrido; extratores de texto e crawlers de IA ignoram o CSS e leem o rótulo como parte da frase. Nas páginas pt-BR isso é texto em inglês no conteúdo principal.
- Correção: localizar o rótulo pelo idioma da página ("(abre em nova aba)") e tirá-lo do fluxo do texto: um único elemento oculto por página referenciado com `aria-describedby` nos links externos, ou não usar `target="_blank"` em links dentro de parágrafos.

## Medium

### M1. `datePublished` do SoftwareSourceCode contradiz o conteúdo
- URLs: `/projects/*` e `/pt/projects/*` (7 + 7).
- Evidência: `/projects/lycaria` diz "delivered on December 6, 2021", mas o nó SoftwareSourceCode (que descreve o código) tem `datePublished: 2026-12-15`. A data é a do texto da página, não do código.
- Correção: adicionar um nó de página (`ItemPage`/`WebPage`, `@id .../projects/<slug>#webpage`) com `datePublished`/`dateModified` (= byline), `author`, `inLanguage`, `breadcrumb`, `isPartOf` e `mainEntity` > `#code`; no SoftwareSourceCode trocar por `dateCreated` real do repo (ou omitir). A regra "byline = datePublished" continua valendo, no nó de página. Ajustar `scripts/check-seo.mjs` (linha 149) para checar o nó de página.

### M2. Byline não leva à página do autor
- URLs: os 14 cases e 14 projetos.
- Evidência: `<dt>By</dt><dd>Ezequiel Nilo (niloodev) · <time ...>` sem link; `author.url` = `https://www.niloo.dev` enquanto `article:author` = `https://www.niloo.dev/about`.
- Correção: linkar o nome no byline para `/about` (`/pt/about` no PT). Opcional: alinhar os dois sinais (ou ambos apontam para `/about`, ou manter `Person.url` na home e o byline como link).

### M3. Depoimentos sem fonte verificável
- URLs: `/about#what-people-say`, `/pt/about`, home e `/work/okn-news-portals`.
- Evidência: "Translated from Portuguese, from public recommendations." sem link para onde estão; `sameAs` só tem GitHub e npm; nenhuma página tem LinkedIn.
- Correção: se as recomendações estão num perfil público (ex.: LinkedIn), linkar a fonte no rodapé da seção e incluir o perfil em `Person.sameAs`. Continuar sem Review/AggregateRating.

## Low

- **L1. Título vs H1 da home.** `/`: `<title>` e `WebPage.name` "Senior Fullstack Developer", H1 e `jobTitle` "Senior Fullstack Software Developer" (PT: "Desenvolvedor Fullstack Sênior" vs "Desenvolvedor de Software Fullstack Sênior"). Aceitável se for por tamanho do título; senão, alinhar o `WebPage.name` ao H1.
- **L2. Valores em inglês no grafo PT.** `/pt`, `/pt/about`: `jobTitle` e `knowsAbout` em inglês; `/pt/work/*`: `about` (ex.: "load balancing", "caching") em inglês. Localizar no PT, mantendo o mesmo `@id`.
- **L3. Forma dos @ids.** `https://www.niloo.dev#webpage` (sem barra) convive com `https://www.niloo.dev/#website`; `WebSite.url`/`Person.url` sem barra final. Funciona; padronizar uma forma (ex.: `https://www.niloo.dev/` e `/#webpage`).
- **L4. Organizações repetidas sem identidade.** Cheesecake Labs, Prezensa, OKN etc. aparecem em `worksFor` e `mentions` sem `@id`/`sameAs`. Dar `@id` estável (ex.: `https://www.niloo.dev/#org-cheesecake-labs`) e reutilizar.
- **L5. SoftwareApplication sem `offers`.** `/projects/frog-devland`, `/projects/vee`: não elegível a rich result de app (o Google exige `offers` e rating; rating está corretamente proibido). Opcional `offers: {price: "0", priceCurrency: "USD"}` só para completude; não esperar estrelas.
- **L6. Lacunas de propriedades nos projetos.** `/projects/lycaria` sem `codeRepository`/`license` na raiz (repos só em `hasPart`); `/projects/magista-rpg` sem `license`. Confirmar se é intencional.
- **L7. Datas antes do deploy.** Todo `published` = 2026-12-15 (hoje) com o site ainda não publicado. Ajustar para a data real de ir ao ar, senão o byline fica anterior à publicação.
- **L8. Sinais visuais de autoria.** Nenhum `<img>` no corpo: a foto (`ezequiel-nilo.webp`) só existe no schema e o `Article.image` é o card OG de texto. Entra naturalmente com a UI de janelas (foto com `alt` no `/about`).

## Notas de pontuação (heurística)

- Conteúdo/E-E-A-T: ~80/100. Experiência e expertise fortes (números próprios, papel explícito, stack, resultados); confiança puxada para baixo por H1/M2/M3.
- Prontidão para citação por IA: ~78/100. Aberturas answer-first e entidades claras; perde por H2 (ruído no texto extraído) e pela falta de links entre páginas.
