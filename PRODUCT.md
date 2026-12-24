# Product

<!-- impeccable:product-schema 1 -->

> Fonte: decisões confirmadas pelo Ezequiel no `career-kb` (`00-decisoes.md`, `canais/portfolio/arquitetura.md`) e nesta etapa (2026-12-15). O copy é do career-kb e não se escreve aqui.

## Platform

web

## Users
- **Quem decide:** recrutadores técnicos e tech leads, no Brasil e fora, que chegam pelo nome, pelo GitHub ou por um link e têm uns 30 segundos para entender quem é, o que faz, qual o melhor trabalho e como falar.
- **Quem aprofunda:** tech leads e devs que abrem 2 ou 3 cases ou projetos para ver decisões técnicas.
- **Quem lê por máquina:** buscadores e assistentes de IA (ChatGPT, Claude, Perplexity) que precisam citar a pessoa certa: o nome compete com um homônimo.

## Product Purpose
O portfolio pessoal de Ezequiel Nilo (niloodev), Senior Fullstack Software Developer em São Paulo. Existe para dar **visibilidade nacional e internacional**, não para procurar emprego: o tom é "aberto a boas conversas". Dá certo quando a pessoa sai sabendo quem ele é, abre um case e entende uma decisão técnica, e quando uma busca pelo nome acha o site.

## Positioning
Um dev fullstack que constrói servidores MCP e agentes de IA que agem com segurança em sistemas reais (sempre com uma pessoa no controle) e moderniza produtos web e mobile (Flutter, Angular, micro-frontends), contado por casos reais com números, num site que se navega como um terminal.

## Operating Context
- Desktop e celular; entra pela home ou direto num case (link, busca, LinkedIn quando voltar).
- Inglês por padrão em `/`, português em `/pt`, mesmos slugs.
- 19 páginas por idioma: home, `/about`, `/work` e 7 cases, `/projects` e 8 projetos open source, mais `/llms.txt`.
- `/mcp`: o próprio site como servidor MCP público e só de leitura, apresentado em `/projects/niloo-mcp`.

## Capabilities and Constraints
- Next.js (App Router) no repo `my-portfolio`, deploy na Vercel; host canônico `https://www.niloo.dev`.
- Visual feito com **`@niloodev/frog-ui`** (design system do próprio autor): só tokens `--frog-*`, só tema escuro.
- **Interação que não muda:** rolar troca de tela como num terminal (palco de telas com troca de tubo CRT), em todas as páginas. Contrato em `design/STAGE.md`.
- Todo o texto no HTML do servidor (SEO e IA); sem JS, documento comum.
- Requisitos de SEO, i18n e JSON-LD: `career-kb/canais/portfolio/handoff-etapa2.md`.

## Brand Commitments
- Nome da entidade: **"Ezequiel Nilo (niloodev)"**; `niloo` só como marca visual e no domínio.
- **Sem sapo** no site (decisão de 2026-12-15): nem modelo 3D de enfeite, nem mascote. O frog-ui segue como a biblioteca, não como tema. **3D só como demonstração de projeto** (decisão de 2026-12-24): `devland.3d`, na página do frog-devland, carregado quando a pessoa diz sim ao cartão de permissão. Ligada, a cena toma a área de trabalho: as janelas saem e as ilhas flutuam no lugar, como o app faz no Windows. Na home, só o atalho. O `onofre.exe` também toma a mesa, sem 3D e sem personagem: um mapa em que a pessoa é o agente. O Wooglet aparece ali porque é parte do app, não mascote do site.
- Destaque: **o verde do frog-ui** (decidido em 2026-12-15, depois de testar um vinho próprio).
- Voz: primeira pessoa, fato logo depois da afirmação, humor como tempero, nunca no lugar da prova. Sem regra de negócio de clientes.

## Evidence on Hand
- Copy final EN e PT: `career-kb/canais/portfolio/copy/` (não inventar texto fora dele).
- Foto: `career-kb/canais/portfolio/assets/ezequiel-nilo-avatar.webp`.
- 5 recomendações públicas do LinkedIn (no copy). Sem métricas de tráfego, sem logos de cliente autorizados, sem prints de telas de clientes.

## Product Principles
1. Prova antes de personalidade: cada tela mostra um fato, um caso ou um caminho.
2. A navegação de terminal é a assinatura; todo o resto se cala em volta dela.
3. Legível por máquina e por pessoa: o mesmo texto serve ao recrutador, ao buscador e à IA.
4. Maduro: sem mascote, sem efeito em tudo; um efeito bem feito na troca de tela. O que é interativo demonstra um projeto.

## Accessibility & Inclusion
WCAG 2.2 AA (padrão do frog-ui): teclado em tudo (inclusive na navegação de telas), foco visível, contraste medido, `prefers-reduced-motion` respeitado, 320 px sem corte.
