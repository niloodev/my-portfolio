# Fase 4 > SEO técnico e prontidão para agentes (re-auditoria)

Data: 2026-12-15. Alvo: build de produção local em `http://localhost:3100` (canonical futuro `https://www.niloo.dev`, não auditado ao vivo).
Skills seguidas: `seo-technical` e `seo-agentic` (scripts `claude-seo` não instalados; checagens feitas à mão com curl, Python e Playwright + axe no Chromium local).
Escopo: só o que mudou desde a fase 1 (head, canonical, hreflang, sitemap, robots, JSON-LD e llms.txt já passam e têm script).

Não medido: fração Lighthouse Agentic Browsing (PSI não alcança localhost e não há Lighthouse local) e dados de campo (CrUX). CWV abaixo são de laboratório.

## Resumo

| Área | Resultado |
|---|---|
| Espelho Markdown | 36/36 páginas: 200, `text/markdown; charset=utf-8`, `X-Robots-Tag: noindex, follow`, `Link` canonical igual ao canonical do HTML, `<link rel="alternate" type="text/markdown">` absoluto no head. 34 links internos, todos absolutos e 200; nenhum link relativo. Paridade de texto com o HTML quase total (diferença: só rótulos de UI e a data) |
| Navegação com JS (desktop) | Links da barra de tarefas, PageDown e menu funcionam: troca de tela, hash atualizado com `replaceState` (sem sequestro do botão Voltar), foco no H2 da tela. Menu Work/Projects expõe `menuitem` com `<a href>` reais |
| axe (wcag2a/aa, 2.1, 2.2) | 0 violações em `/`, `/about`, `/work/onofre-ai-sales-agent`, `/pt/projects/frog-ui`, desktop e celular |
| Sem JS, desktop e tablet (701 a 1440 px) | Documento corrido, todos os H1/H2/H3 e parágrafos visíveis (só a árvore de decisões some, de propósito) |
| Sem JS, celular (até 700 px) | Quebrado (ver Alto 1) |
| CWV lab (CPU 4x, rede móvel) | LCP 1,47 a 1,85 s; CLS 0,000 a 0,019 desktop e 0,057 a 0,062 celular; TBT 49 a 127 ms; 608 KB de JS |
| Cabeçalhos de segurança | nosniff, Referrer-Policy, X-Frame-Options DENY, Permissions-Policy e HSTS em HTML, `.md`, 404 e `/og`. Falta CSP |

## Crítico

Nenhum.

## Alto

### 1. Sem JS no celular a página vira uma única janela sobreposta
- URL: todas, viewport até 700 px com JavaScript desligado (ex.: `/work/onofre-ai-sales-agent`, `/`).
- Evidência: em 390x844 sem JS, `/work/onofre-ai-sales-agent` tem `scrollHeight` 844 (uma tela) e só aparece a janela `RESULT.MD` vazia por cima de tudo; o H1 fica coberto. Em `/` aparece só `LETS-TALK.MD`. Palavras de texto escondidas: 216 de 725 (case), 373 de 1003 (home), 382 de 1344 (about), 217 de 612 (frog-ui PT); headings "The problem", "What I did", "Stack" invisíveis. Capturas: `/tmp/claude-1000/s/451353419862/scratchpad/aud-mobile-nojs_work_onofre-ai-sales-agent.png` e `aud-mobile-nojs_.png`.
- Causa: o bloco de celular em `app/desktop.css` (linhas 283 e 284) define `.win { display: none }` e `.win.is-front { position: absolute; inset: 0 0 auto 0; max-height: 100% }`, e o bloco `@media (scripting: none)` (linha 300) não desfaz `display` nem `inset`/`max-height`. Toda janela que o servidor marca `is-front` fica empilhada no mesmo lugar. Além disso `.menus` some no celular e o menu compacto é um dropdown que não abre sem JS: sobra só o logo e o PT como navegação.
- Correção: no bloco `@media (scripting: none)`, depois das regras de celular, acrescentar algo como `.win, .win.is-front { display: flex; position: static; inset: auto; max-height: none; translate: none; }` e `.win .win__body { max-height: none; overflow: visible; }`; mostrar `.menus` também no celular sem JS (ver Médio 1 para que tenham links). Validar repetindo o teste em 390x844 com JS desligado: zero headings escondidos e altura do documento maior que a tela.

## Médio

### 1. Menus Work e Projects só existem depois do JS: hubs sem link no HTML do servidor
- URL: `/about`, `/pt/about` (sem `<a>` para `/work` nem `/projects`); os 14 cases (sem link para `/projects`/`/pt/projects`); os 14 projetos (sem link para `/work`/`/pt/work`).
- Evidência: o HTML servido tem `<button aria-haspopup="menu">Work</button><div popover="manual" class="frog-menu ..."></div>` com o popover vazio. Com JS o menu traz 9 `<a href>` corretos; sem JS (crawler sem render, agente que lê HTML, usuário sem JS) os botões não fazem nada. A profundidade de rastreio segue boa (home e breadcrumb ligam tudo), mas os hubs perdem links internos de metade do site.
- Correção: renderizar os itens do menu no servidor (o popover fechado já não aparece, mas os `<a>` ficam no HTML) ou colocar um `<a href="/work">`/`<a href="/projects">` real no próprio gatilho (link + botão de seta separado). Conferir com `curl -s /about | grep 'href="/work"'`.

### 2. Com JS, a árvore de acessibilidade e o DOM renderizado mostram só a tela ativa
- URL: todas. Medido em `/`, `/about`, `/work/onofre-ai-sales-agent`, `/pt/projects/frog-ui`.
- Evidência: ao carregar, o `ariaSnapshot` do body tem 605/533/436/406 palavras no desktop contra 1032/1299/811/645 no `<main>`; no celular (412x915) 230/296/170/214, com 920 de 1003 palavras de texto da home em elementos ocultos (`visibility: hidden` nas telas inativas e `display: none` nas janelas que não estão na frente). Navegar resolve (a barra de tarefas e o PageDown expõem cada tela), mas um agente que lê a árvore ou o `innerText` no carregamento vê só o hero. No celular o cliente também muda o texto do H2 para "Featured work (1/2)" e "(2/2)", diferente do servidor, e cria ids `#featured-work-2` que não existem no HTML.
- Risco SEO: o Googlebot Smartphone renderiza esse layout; Google indexa conteúdo escondido por UX, mas é sinal mais fraco que texto visível e o H2 renderizado diverge do servido.
- Correção: (a) um link visível "texto corrido / Markdown" (para `/index.md`, `/about.md` etc.) na barra de menu ou na bandeja, que dá ao agente e ao leitor sem paciência o documento inteiro em um clique; (b) manter o texto do H2 idêntico ao do servidor e pôr o "(1/2)" num `<span aria-hidden="true">` ou só no rótulo da barra de tarefas.

### 3. Sem Content-Security-Policy
- URL: todas (`next.config.ts`, `headers()`).
- Evidência: `curl -sI /` traz os 5 cabeçalhos configurados e nenhum `Content-Security-Policy`; também não há `Cross-Origin-Opener-Policy`. Todos os recursos da página são do próprio domínio (só há um `<script>` externo, de mesma origem, e os scripts inline do RSC).
- Correção: uma CSP estática compatível com páginas pré-renderizadas (sem nonce, que forçaria render dinâmico): `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'; upgrade-insecure-requests`, mais `Cross-Origin-Opener-Policy: same-origin`. Testar na Vercel (Analytics e Speed Insights usam `/_vercel/*`, mesma origem). Cabeçalhos de segurança não são fator de ranking; é higiene.

## Baixo

1. CLS no celular usa metade do orçamento > `/`, `/work/onofre-ai-sales-agent` em 390x844: um único shift de 0,051 em `.desk` (y 52 > 104, altura 732 > 680) quando a barra `.switch` de 52 px aparece após a hidratação (o servidor não a renderiza porque `st.wins` só existe no cliente). Correção: renderizar a `.switch` no servidor a partir das janelas da tela, ou reservar os 52 px da barra (a variável CSS `switch-h` que hoje só vale com `:has(.switch)`) via CSS no breakpoint de celular quando a tela tem mais de uma janela.
2. Rota interna do espelho exposta > `/md/about` responde 200 com o mesmo Markdown de `/about.md`. Correção: `redirects()` de `/md/:path*` para `/:path*.md` (redirects rodam antes do rewrite e só sobre a URL pedida, sem loop).
3. `llms.txt` não anuncia o espelho > `/llms.txt` lista as páginas HTML mas não diz que existe `/<página>.md` (home `/index.md`). Correção: uma linha no topo ("Every page has a Markdown version: append `.md`; home is `/index.md`") ou apontar os links para as versões `.md`.
4. Markdown sem data > o HTML mostra `<time dateTime="2026-12-15">` (lastmod) e o `.md` não. Correção: incluir `Updated: ${page.lastmod}` no rodapé gerado em `app/md/[...path]/route.ts`.
5. Deep link para seção agrupada perde o alvo > `/about#stack` (link "Full stack and where I used it" da home) abre a tela certa, mas o foco vai para o H2 "Contact" e o hash vira `#education-and-languages`; `/#lets-talk` vira `#stack`. Correção: quando o hash nomeia uma seção dentro de uma tela agrupada, focar o heading dessa seção e manter o hash.
6. Cursor no H1 > `<h1>…approves<span aria-hidden="true">_</span></h1>`: o `textContent` do H1 termina em "_" para quem extrai texto do HTML. Correção: desenhar o cursor com `::after` no CSS.
7. Títulos duplicados na home > os dois cards de arquivo do hero são `<h2>` com o mesmo texto que os `<h3>` de Featured work. Correção: rebaixar os cards do hero para `h3` ou `p`.
8. Scripts da Vercel no build local > `/_vercel/insights/script.js` e `/_vercel/speed-insights/script.js` dão 404 servidos como `text/html` (4 erros de console por página fora da Vercel). Correção opcional: renderizar `<Analytics/>` e `<SpeedInsights/>` só quando `process.env.VERCEL` existir.
9. Informativo > o espelho combina `noindex` com `Link rel="canonical"` (sinais mistos, mas o efeito prático, não indexar o `.md`, é o desejado); não há negociação por `Accept: text/markdown` (opcional, o padrão de URL `.md` já atende); o `.md` sai sem gzip no `next start` local (a Vercel comprime na borda).

## O que foi verificado e passou

- Espelho Markdown nas 36 URLs do sitemap: status, `Content-Type`, `X-Robots-Tag`, `Link` canonical (comparado byte a byte com o canonical do HTML), descoberta pelo `<link rel="alternate">`, links absolutos e válidos, `/nope.md` e `/sitemap.md` com 404 real, `/about.md/` com 308 para `/about.md`.
- Navegação de agente com JS no desktop: clique em cada link da barra de tarefas, sequência de PageDown até a última tela (para no fim, sem loop), menu Work com 9 `menuitem`, hash inicial (`/#open-source`, `/about#how-i-work`) abrindo a tela certa.
- Sem JS no desktop e tablet: headings e texto completos, sem overflow horizontal; nav de páginas, breadcrumb (`/` e hub) e link de idioma com `hreflang` presentes no HTML de todas as páginas.
- Back button: só `history.replaceState` no `hooks/useStage.ts`, nenhum `pushState`.
