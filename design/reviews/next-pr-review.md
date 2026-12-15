# Etapa 3, fase 5: pr-review da branch `next-v2` contra `main`

Data: 2026-12-15. Resultado: 5 Warnings e 5 Suggestions, todos corrigidos com o OK do Ezequiel.

## Warnings
- **Import circular `lib/pages/desktop.ts` ↔ `components/SitePage.tsx`:** `datedOf` foi para `lib/seo`.
- **Dois `slugify`, um no script de build e outro em `lib/markdown`:** um teste agora confere `slugify(título) === id` em todas as seções do copy (`tests/unit/content.test.ts`).
- **`ListEntry` × `ListItem`, o mesmo tipo escrito duas vezes:** `ListEntry` virou um reexport de `ListItem`.
- **Regra do sufixo "(1/2)" espalhada em três lugares:** `PART`, `withPart` e `baseTitle` em `lib/desk/screens.ts`.
- **Cast do JSON e asserções `!` sem explicação:** o cast ganhou comentário. `metaFields` e `factItems` passaram a usar um type guard. Os demais `!` ganharam comentário ou viraram narrowing.

## Suggestions
- **Código morto:** saíram `LANGS` e `langOf`.
- **Nomes repetidos com sentidos diferentes:** em `lib/seo`, `kindOf` virou `pageKind` e `shortName` virou `pageShortName`.
- **Teste de CSP genérico demais:** ele ignorava qualquer 404. Agora registra as respostas e ignora só `/_vercel/`.
- **`dropNotes` sem teste:** foi extraído para `scripts/notes.mjs`, com teste. O `check-seo` também confere que `/x.md` inexistente devolve 404.
- **HANDOFF §2 descrevia o plano antigo:** ganhou uma nota apontando para a §10.

## Motion parity mais robusta
- **Sequência de telas:** passa a ser comparada sem o flag `settled`, que muda um quadro antes ou depois nas duas implementações e só é lido na saída.
- **Ir e voltar em 40 ms:** é uma corrida nas duas implementações. Agora só se compara a regra: voltar não religa a tela.
- **Abertura:** só a duração é comparada, com tolerância de 4 quadros, porque a hidratação pode atrasar o `animationstart` do Next.
- **Resultado:** 6 de 7 execuções saíram iguais em todos os cenários. A outra divergiu com a máquina sob carga.
