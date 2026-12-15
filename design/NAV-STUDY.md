# Estudo de hierarquia de navegação (sites com estética de sistema operacional)

> Pedido do Ezequiel em 2026-12-15: "a hierarquia da navegação ficou muito confusa". Pesquisa web + leitura do PostHog (o maior site em produção feito como um sistema operacional), para cruzar com a crítica da v3.

## O problema na v3
Quatro caminhos disputam o mesmo papel, sem dizer qual é o principal:
1. **Ícones da área de trabalho** (work, projects, about.txt, github, contact): levam a **páginas**.
2. **Menu Iniciar** (NILOO_): também leva a **páginas**, mas fica escondido.
3. **Barra de tarefas**: mostra as **telas da página atual**, mas parece "programas abertos", então lê como se fossem páginas.
4. **Terminal**: leva a páginas por comando.
Resultado: quem chega não sabe onde está (qual página, qual tela) nem qual é o caminho "oficial".

## O que as referências fazem
- **PostHog** (site inteiro como sistema operacional): o caminho "formal" é uma **barra de menu fixa** (o autor de uma análise chama de "the formal route"); os itens da área de trabalho **apontam para os mesmos destinos** da barra; o logo no canto é a volta para casa. Páginas de produto seguem **a mesma estrutura em todas** ("Same structure. Across the board."), com seções em ordem fixa. Eles reconhecem que a metáfora de sistema operacional é "initially a jarring experience", e no app tiraram "clutter" juntando tudo num menu com busca e pastas.
- **Templates e projetos de "portfolio OS"** (RetroOS, Vintage OS, PixelOS, Windows XP Desktop, Portfolio Windows 95): a **barra de tarefas navega páginas** como programas; o menu Iniciar agrupa; janelas vêm para frente no clique. Funciona quando **um** desses é o caminho principal e os outros são atalhos.
- **Sites de terminal/TUI** (bnied.dev, Drera Labs, Terminal Astro): o teclado e um comando `help` recompensam quem explora, mas nunca são o único caminho.

## Princípios para o niloo.dev
1. **Uma camada, um papel.** Página e tela nunca usam o mesmo componente.
2. **Um caminho formal sempre visível** para páginas; o resto são atalhos para os mesmos destinos.
3. **"Onde estou" sempre visível:** página atual + tela atual (N de M), no mesmo lugar em toda página.
4. **Mesmo molde em todos os cases e projetos** (janela do documento + propriedades + visualizador; depois uma área de trabalho por seção).
5. **Índices como pastas:** `/work` e `/projects` são janelas de pasta; cada página tem o caminho de volta para a pasta.
6. **Terminal e teclado como atalhos** de quem explora, com `help`.
7. **Celular:** uma navegação só (menu), sem empilhar camadas.

## Proposta (a decidir com a crítica da v3)
| Camada | Papel | Muda o quê |
|---|---|---|
| **Barra de menu no topo** (fixa, como a de um sistema antigo) | **Páginas** (caminho formal): `NILOO_` (início) · Work · Projects · About · EN/PT | Substitui o menu Iniciar escondido |
| **Endereço na barra** (ex.: `~/work/onofre-ai-sales-agent`) | **Onde estou**, com cada parte clicável (volta para a pasta) | Novo |
| **Barra de tarefas embaixo** | **Telas desta página**, com rótulo "nesta página" e `3/6` | Mantém, mas deixa claro que é a página atual |
| **Ícones da área de trabalho** | Só na home, como **atalhos** para as pastas e o contato | Saem das páginas internas |
| **Terminal** | Atalho de quem explora (`help`, `ls`, `open`) | Mantém |

## Fontes
- [Why our website looks like an operating system (PostHog)](https://posthog.com/blog/why-os)
- [Redesigned nav menu (PostHog)](https://posthog.com/blog/redesigned-nav-menu)
- [PostHog.com site architecture](https://posthog.com/handbook/engineering/posthog-com/technical-architecture)
- [I went everywhere on PostHog's new website (Developer-led)](https://developerled.substack.com/p/i-went-everywhere-on-posthogs-new)
- [RetroOS (Framer)](https://www.framer.com/marketplace/templates/retroos) · [Vintage OS (Framer)](https://www.framer.com/marketplace/templates/vintage-os/) · [Windows XP Desktop (Framer)](https://framer.com/marketplace/components/windows-xp-desktop/?via=elliot-li)
- [Portfolio Windows 95 (GitHub)](https://github.com/Many0nne/portfolio) · [web xp (GitHub)](https://github.com/aduncandev/web-xp) · [PortfolioOS/windows](https://github.com/PortfolioOS/windows)
- [Retro terminal portfolio (DEV)](https://dev.to/arya_koste_5845807df94776/back-to-the-roots-a-retro-terminal-portfolio-that-takes-you-to-1995-2ehb) · [Drera Labs terminal website (DEV)](https://dev.to/gustavosbarreto/drera-labs-terminal-website-4ecn) · [Terminal Astro](https://astro.build/themes/details/terminal-astro/)

## Feedback do Ezequiel sobre a v3 (2026-12-15, depois do estudo)
- **Janelas com scroll mínimo** (uma ou duas linhas a mais): a altura máxima fixa por layout corta conteúdo que quase cabia. Na v4: janela com altura natural; se a área de trabalho passar pouco do espaço (até ~25%), ela **encolhe para caber** (o `fit` do `Experience.tsx`); só conteúdo realmente longo ganha rolagem dentro da janela.
- **Seções com poucas janelas e informação solta na tela:** na v4, **seções curtas vizinhas dividem a mesma área de trabalho** (cada uma na sua janela, até 3 por tela); a tela que ficar com uma janela só usa a área de trabalho de verdade (janela larga, alinhada ao topo da área útil), em vez de uma caixa pequena no meio.

## Decisões do Ezequiel para a v4 (2026-12-15)
- **Hierarquia:** barra de menu fixa no topo (NILOO_, Work ▾ com os cases, Projects ▾ com os projetos, About, EN/PT, relógio de São Paulo) = caminho formal das páginas. Barra de baixo = só as telas da página atual, com o nome da página antes e "N/M". Ícones da área de trabalho só na home, como atalhos.
- **Janelas de verdade no desktop (≥ 1024 px):** arrastar pela barra de título, clicar traz para frente, minimizar e fechar funcionando; tudo volta à posição ao trocar de tela. No celular, a janela da frente maximizada.
- **Botões das janelas:** `_ □ ×` retrô (no lugar das bolinhas).
- **Efeito:** CRT janela por janela continua, com teto (tudo ligado em até ~0,8 s) e sem repetir ao voltar para a mesma tela.

## Decisão do Ezequiel depois da crítica da v4 (2026-12-15)
- **frog-ui só tem destaque em Projects.** Sai o banner do frog-ui do hero da home; no lugar, uma janela com os cases em destaque (IA e MCP primeiro, com os números que o copy já tem). O frog-ui continua na vitrine de Open source e em /projects.

## Decisão do Ezequiel (2026-12-15, durante a v6)
- **A régua do frog-ui sai das rodadas de crítica do portfólio.** Levar o `Flow` e a barra segmentada para o pacote é outra demanda, para depois. As rodadas seguem com impeccable, movimento e o revisor de portfólio às cegas.
