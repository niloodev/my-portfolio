# Fase 1 > prontidão para busca por IA e agentes (seo-geo + seo-agentic)

Data: 2026-12-15. Alvo: build de produção local em http://localhost:3100 (36 URLs do sitemap, EN + PT). Host canônico futuro: https://www.niloo.dev. Nada de código foi alterado.

## Método e limites

- Skills `seo-geo` e `seo-agentic` carregadas. Os scripts empacotados (`lighthouse_agentic.py`, `agentic_check.py`, `agent_ux_check.py`) não existem neste ambiente (`CLAUDE_PLUGIN_ROOT` vazio). No lugar deles: `curl` (cabeçalhos, robots, llms.txt, sitemap, sondas de descoberta), parser Python sobre o HTML do servidor das 36 páginas, e Playwright + axe-core do próprio `node_modules` (só leitura) em 9 páginas, com JS ligado e desligado, medindo CLS e a árvore de acessibilidade.
- **Fração Lighthouse Agentic Browsing: não medida** (PSI precisa de URL pública). Ficou de fora também: visibilidade em assistentes ao vivo, checagem fora do site (perfis GitHub/npm), WebSearch, WAF.
- Este relatório não repete o que já está em `next-fase1-seo-schema-content.md`; quando o achado é o mesmo, só aponta para lá.

## O que já está certo (não mexer)

- **Todo o texto vem no HTML do servidor.** Texto visível com JS e sem JS é idêntico nas 9 páginas medidas (ex.: `/` 5.801 caracteres nos dois casos). Crawlers que não rodam JS (GPTBot, PerplexityBot, Claude-SearchBot) leem tudo.
- **CLS 0,000** nas 9 páginas (1366×768, JS ligado).
- **robots.txt** (200, `text/plain`): `User-agent: *` mais um grupo nomeado com 16 agentes de IA, `Allow: /` e `Content-Signal` repetido **dentro de cada grupo** (certo pela seleção de grupo da RFC 9309), `Sitemap:` absoluto no host www.
- **llms.txt** (200, `text/plain; charset=utf-8`): H1, blockquote, links Markdown por seção, seção PT, "Optional". Passa nas regras do audit `llms-txt` do Lighthouse (H1 numa linha, link numa linha, mais de 50 caracteres). **Nenhuma instrução a IA.** Conferi cada fato contra o texto das páginas: 38 ferramentas, OAuth 2.1, rascunhos; 840 testes; 29 chamadas nativas; RTK Query; ~5 estagiários e 10+ projetos; 78 > 98; Piauí; 100 componentes; 36 ferramentas; WCAG 2.1 AA; vee > frog-ui; 25+ projetos; Prezensa/Cheesecake. Tudo bate.
- **404 de verdade** em URL desconhecida (`/nope-xyz`, `/.well-known/*`, `/index.md`): sem catch-all 200, o que mantém `llms-txt` e `ard-schema` corretos no Lighthouse.
- **Entidade clara:** nome + handle lado a lado no H1 da home e do About ("Ezequiel Nilo (niloodev)"), nos `<title>`, nos bylines e no "Quick facts" do About ("Name Ezequiel Nilo (handle: niloodev)"). Person com `@id` estável, `alternateName` [niloodev, niloo], `sameAs` GitHub + npm, e os dois perfis também como links visíveis na home e no About.
- **Aberturas citáveis:** home e About respondem quem, o quê, onde, desde quando e onde trabalha nas primeiras 60 palavras; `/work` e `/projects` abrem com uma frase-resumo com o nome.
- Landmarks ok: um `<main>`, `<section aria-labelledby>`, depoimentos em `<figure><blockquote><figcaption>`; links externos com texto acessível; botões de copiar com 30×30 px (acima do mínimo de 24 px).

## Critical

Nenhum.

## High

### H1. Campo de e-mail sem rótulo reprova a árvore de acessibilidade para agentes
- URLs: `/`, `/about`, `/pt`, `/pt/about` (6 campos).
- Evidência: axe `label` (impacto critical) em `#_R_2acltivb_` e `#_R_ilkltivb_` na home, 1 no About, e o mesmo no PT. Marcação: `<input class="frog-input__control" readOnly value="niloodev@gmail.com">` sem `<label>`, `aria-label` nem `aria-labelledby`. Na árvore o agente vê `textbox: niloodev@gmail.com` + `button "Copy"`, com dois botões "Copy" iguais na home. `label` é uma das 33 regras do audit `agent-accessibility-tree`: com isso a home e o About **reprovam** esse audit (projeção pela mesma regra axe, não é uma execução do Lighthouse). `/work`, `/projects`, cases e projetos medidos: 0 violações.
- Correção: no `CopyField` de `components/content/Blocks.tsx` (linha 67), passar um nome ao input (`aria-label={ui.email}`, ex.: "Email address" / "Endereço de e-mail", ou o `label` do `Input` do frog-ui) e um `copyLabel` com contexto ("Copy email" / "Copiar e-mail"). Vale corrigir na origem, no frog-ui, exigindo nome no `CopyField`.
- Como confirmar: rodar de novo o axe com a regra `label` nas 4 URLs (0 violações) e, depois do deploy, o Lighthouse Agentic Browsing.

### H2. Plano da UI de janelas: quatro pontos que podem tirar o conteúdo dos agentes
Não afeta o HTML de hoje, mas está escrito em `design/HANDOFF.md` §2, §4 e §5 e vale decidir antes de implementar.
- **Telas inativas com `visibility: hidden` e decisões fechadas com `inert`.** As duas coisas tiram o conteúdo da árvore de acessibilidade e do `innerText`. Agentes de navegador (Claude in Chrome, agente do ChatGPT, Gemini in Chrome) leem a página por essa árvore ou por texto renderizado, então depois da hidratação vão ver **só a tela ativa** e nada das decisões fechadas. O HTML do servidor continua completo (bom para crawlers), mas o agente que navega perde o resto. Correção: (a) cada tela e cada decisão alcançável por um controle real com nome (`<a href="#id-da-secao">` nas abas e no menu; `<button aria-expanded aria-controls>` ou `<details>` nas decisões, não `inert`); (b) um link visível para a "versão documento" (o próprio HTML do servidor sem o palco, ou o Markdown do M2), para o agente pegar a página inteira de uma vez.
- **CLS na hidratação.** O servidor entrega o documento em fluxo e o palco só liga quando o cliente põe a classe no `<html>`. Essa troca, sem input do usuário, conta como layout shift e pode passar fácil de 0,1. O CLS é um dos audits contados do Lighthouse Agentic e é P0. Correção: decidir o layout antes da primeira pintura (CSS do palco atrás de `@media (scripting: enabled)` ou um script inline bloqueante no `<head>` que põe a classe antes do body), deixando a hidratação só ligar o comportamento. Confirmar com o mesmo teste de CLS (JS ligado) usado aqui.
- **A roda troca a tela sozinha.** Agentes de visão e de navegador leem rolando a página. Com rolagem sequestrada, cada rolagem vira troca de tela (com animação de 160 a 320 ms), e o agente lê fora de ordem ou perde telas. Correção: manter a troca por roda, mas garantir que teclado (PageDown, setas), abas e hash levem a cada tela, e que o hash mude a cada tela confirmada (o plano já prevê isso); conferir com o agente real (Claude in Chrome) depois de implementar.
- **Controles novos precisam de nome único.** Botões `_ □ ×` de janela, ícones da área de trabalho, prateleira de reabrir, `Terminal` (input), `DropdownMenu` e paginador: cada um com nome acessível que diga o alvo ("Minimizar janela Onofre", "Reabrir janela Stack"), o input do terminal com rótulo, e menus que abrem por clique e teclado, não só por hover. São as regras `button-name`, `label`, `aria-*` do audit da árvore.

### H3. Sem `<nav>` nem link de idioma: o agente não sai da página
- Já descrito em `next-fase1-seo-schema-content.md` H1; confirmado aqui com JS ligado: 0 `<nav>` em todas as páginas; um case tem 5 a 6 links (ex.: `/pt/work/onofre-ai-sales-agent`: 5), nenhum para `/projects`, `/about` ou para o espelho no outro idioma.
- Para agentes isso pesa mais do que para crawlers: crawler acha tudo pelo sitemap e hreflang, mas um agente que chega num case vindo de uma busca só navega por links. A correção é a mesma do outro relatório; na UI de janelas, a barra de menu precisa ser `<nav>` com `<a href>` reais no HTML do servidor, e o botão EN/PT um link para o espelho (o handoff já prevê).

## Medium

### M1. Aberturas de case e projeto não dizem de quem é o trabalho
- URLs: 26 dos 28 cases/projetos (EN + PT; a exceção é frog-ui, que cita `@niloodev/frog-ui`).
- Evidência: as aberturas (70 a 100 palavras) são em primeira pessoa sem o nome: "As the only developer on the marketing team at Cheesecake Labs, ... I rebuilt cheesecakelabs.com..."; "O Onofre é um 'funcionário digital' de IA que construí na Cheesecake Labs...". O nome só aparece no byline, que vem **depois** da abertura. Um trecho citado sozinho por uma IA perde a autoria; ela precisa inferir "I" a partir de outro bloco.
- Correção (escolha uma): mover o byline "By Ezequiel Nilo (niloodev) · data" para logo abaixo do H1, antes da abertura; ou pôr o nome na primeira frase ("Ezequiel Nilo (niloodev) rebuilt cheesecakelabs.com..."), mantendo o resto em primeira pessoa. A primeira opção não mexe no copy.

### M2. Sem versão Markdown das páginas
- Evidência: `GET /` com `Accept: text/markdown` devolve `text/html`; `/about.md`, `/index.md` e `/llms-full.txt` dão 404. O copy já nasce em Markdown (career-kb + `lib/markdown.ts`).
- Por que importa aqui: quando a UI de janelas esconder as telas inativas (H2), o Markdown é o jeito mais limpo de um agente ler a página inteira. Nenhum agente de consumo confirma que pede Markdown; é uma camada opcional, não ganho de citação.
- Correção: route handler que serve `/<caminho>.md` a partir do copy (e, se quiser, negociação por `Accept: text/markdown` com `Vary: Accept`), `<link rel="alternate" type="text/markdown" href="...md">` no `<head>`, e os `.md` listados no `llms.txt`. Confirmar com `curl -H 'Accept: text/markdown'` e o `.md` de cada rota.

## Low

- **L1. llms.txt: voz e uma frase ambígua.** O arquivo é em terceira pessoa, mas a linha do `bootstrap-architecture-atomic` diz "how I work with AI coding agents, written down: I decide and validate...". E "Olhar Digital kept its existing infrastructure (as part of the team), PageSpeed from 78 to 98" pode ser lido como se a equipe tivesse feito os dois. Sugestão: "his handbook for working with AI coding agents: he decides and validates, agents build and review" e "as part of the team, kept Olhar Digital on its existing infrastructure; he took PageSpeed from 78 to 98".
- **L2. Política de treino aberta para todos.** `ai-train=yes` vale para GPTBot, ClaudeBot, CCBot, Google-Extended e Applebot-Extended. O comentário em `app/robots.txt/route.ts` diz que foi decidido em 2026-12-15, então é só para registro. `Content-Signal` não afeta o Google Search.
- **L3. Títulos de seção genéricos nos cases.** "The problem", "What I did", "Result" se repetem nos 14 cases; um trecho tirado de "Result" não diz de qual projeto é. Os H3 já são descritivos. Opcional, e o Google diz que não precisa fatiar conteúdo para IA: "Result: marketing publishes every week" ou similar.
- **L4. E-mail visível só como `value` de input.** Extratores que leem só o texto dos nós veem "Email me" (o `mailto:` está certo), mas não o endereço. Opcional: mostrar `niloodev@gmail.com` também como texto do link.
- **L5. Depois do deploy (não testável aqui).** (a) Conferir que o firewall da Vercel (Bot Protection / regra de bots de IA) não desafia nem bloqueia agentes de IA em páginas, `robots.txt` e `llms.txt`; (b) apex `niloo.dev` com 301 para `www`; (c) rodar o Lighthouse Agentic Browsing (mobile e desktop) e anotar a versão. Com H1 corrigido, a expectativa é N = 3 (árvore, CLS, llms.txt) e 3/3, sem WebMCP nem ARD.
- **L6. `/favicon.ico` dá 404** (há `icon.svg` via `<link rel="icon">`). Alguns clientes ainda pedem o `.ico` direto; opcional.

## Política de acesso (uma linha por finalidade)

- **Treino:** liberado (GPTBot, ClaudeBot, CCBot, Google-Extended, Applebot-Extended, Bytespider, meta-externalagent, Amazonbot; `ai-train=yes`).
- **Busca e citação:** liberado (Googlebot via `*`, OAI-SearchBot, Claude-SearchBot, PerplexityBot, DuckAssistBot; `search=yes`).
- **Disparado pelo usuário:** liberado (ChatGPT-User, Claude-User, Perplexity-User, MistralAI-User; `ai-input=yes`). Google-Agent e similares ignoram robots.txt; nada a fazer, o site é público.

## Fora de escopo de propósito

- WebMCP, `ai-catalog.json`, ARD, API Catalog, OAuth metadata, A2A: o site não tem formulários, APIs nem transações. Não adicionar.
- Status dos padrões (checado em 2026-12-15 pelas referências da skill): `Content-Signal` é política da Cloudflare (rascunho IETF expirou em 2026-04-04), sem declaração do Google; `llms.txt` é proposta da comunidade e o guia de IA do Google diz que não ajuda nem atrapalha na busca; WebMCP e ARD são rascunhos.

## Ordem sugerida

1. H1 (rótulo do e-mail): pequeno, destrava o audit da árvore.
2. H3 (nav + idioma) junto com o H1 do outro relatório.
3. M1 (byline acima da abertura).
4. Antes de começar a UI de janelas: decidir H2 (como esconder sem sumir da árvore, layout antes da primeira pintura) e, se for fazer, M2 (Markdown) como rede de segurança para agentes.
