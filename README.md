<h1 align="center">
  <br>
     <img src="./app/icon.svg" alt="niloo.dev" width="20%">
  <br>
    niloo.dev
  <br>
</h1>

<h4 align="center">My open-source developer portfolio: a retro desktop with windows, built with <a href="https://nextjs.org/" target="_blank">Next</a> and my own design system, <a href="https://frog-ui.niloo.dev" target="_blank">@niloodev/frog-ui</a>.</h4>

<p align="center">
  <a href="#about">About</a> •
  <a href="#setup">Setup</a> •
  <a href="#checks">Checks</a> •
  <a href="#deployment">Deployment</a> •
  <a href="#structure">Structure</a> •
  <a href="#tools">Tools</a> •
  <a href="#author">Author</a>
</p>

## About

- This is my personal portfolio (**Ezequiel Nilo / niloodev**), built as an old computer's desktop: a menu bar with the pages, a task bar with the screens of the page, and real windows you can bring to the front, drag, shade, maximize and close.
- Scrolling switches screens like an old monitor: the windows power off and the next ones power on. With reduced motion it is a straight cut.
- It is **bilingual (EN / PT)**, with each page at its own URL (`/` and `/pt`).
- I keep every word in one place, a private knowledge base. `scripts/build-content.mjs` turns it into `content/content.json`, so the site never carries hand-typed copy.
- **Every word is in the server HTML.** Without JavaScript the same page reads as a plain document, which is what search engines and AI agents get.
- I built it **SEO ready**:
  - static pages, with canonical and hreflang on every page;
  - JSON-LD (Person, Article, SoftwareSourceCode and more);
  - a sitemap with language alternates, and `robots.txt` open to search and AI crawlers;
  - `llms.txt`, a Markdown mirror of each page (`/about.md`) and one Open Graph image per page.
- It is also a **public MCP server**, at `https://www.niloo.dev/mcp`, with 6 read-only tools: five read the same content, and one only writes a draft of an email to me. To connect it: `claude mcp add --transport http niloo https://www.niloo.dev/mcp`. The code is in `lib/mcp/` and `app/mcp/`.
- `curl -L niloo.dev` prints any page as text for a terminal, in windows drawn with box characters (`lib/ansi.ts`).
- Two projects run inside their own pages: `onofre.exe`, a scripted story where the visitor is the agent and sees, on a map, what it can read and what is out of its reach, and `devland.3d`, the islands of frog-devland drawn in blocks with three.js. Each one takes the whole desk, and nothing of it is downloaded before the visitor opens it (`design/STAGE.md`).
- I designed it in a separate HTML prototype first, refined over seven critique rounds (`design/`), then ported it here with tests that prove it behaves the same.
- I instrumented it with **Vercel Analytics** and **Speed Insights**.

## Setup

- Node version 20 or above.
- Run (`npm install`) to install the packages.
- Use (`npm run dev`) to start the development server at [http://localhost:3000](http://localhost:3000).
- The copy lives in `content/content.json`. To rebuild it from the knowledge base, run (`npm run content`). It needs the private `career-kb` repository next to this one, or `COPY_DIR`.

```bash
npm install
npm run dev            # development
npm run dev:fixtures   # development with sample posts in the blog, on port 3201
npm run build          # production build
npm run start          # serve the production build
npm run content        # rebuild content/content.json from the copy
```

## Checks

```bash
npm run lint           # ESLint
npm run typecheck      # TypeScript
npm test               # unit tests, including parity with the design prototype
npm run content:check  # content/content.json is up to date with the copy
npm run build && npm run check:seo   # every page's server HTML against the copy, metadata, JSON-LD, sitemap, robots, llms.txt
npm run build:fixtures # a second build, with sample posts in the blog (tests/fixtures/notes), in .next-fixtures
npm run test:e2e       # Playwright: keyboard, windows, reduced motion, no JavaScript, axe (needs the two builds)
```

Against the HTML prototype (served from `design/prototype` on port 4321) and a production build on port 3100:

```bash
node scripts/parity.mjs          # side-by-side captures and overflow per screen size
node scripts/motion-parity.mjs   # window animations and screen switches, frame by frame
node scripts/perf.mjs            # lab LCP, CLS and TBT with a slow CPU and network
```

## Deployment

I deploy it on [Vercel](https://vercel.com/) as a standard Next.js app. The canonical host is `https://www.niloo.dev`, and the apex and `http` redirect to it.

## Structure

```
app/
  (en)/, (pt)/pt/      # one root layout per language (<html lang> on the server), same routes
  og/, md/, ansi/      # Open Graph images, the Markdown mirror (/about.md) and the pages as text for curl
  mcp/                 # the MCP server
  robots.txt/, llms.txt/, sitemap.ts
  desktop.css          # the desktop, ported as is from the prototype
components/
  desktop/             # menu bar, task bar, windows, screens, desks, terminal, the map of onofre.exe, the 3D islands
  content/             # the copy's blocks (paragraphs, lists, quotes, entries)
  visuals/             # flows, reports, meters, splits, bars, the timeline, onofre.exe and devland.3d
hooks/                 # the stage (screen switching) and browser facts
lib/
  content/             # typed access to content/content.json (server only)
  desk/                # which sections share a screen, how a desk is named and packed
  seo/                 # metadata, alternates and JSON-LD
  mcp/                 # the tools and the search of the MCP server
  devland/             # devland.3d: the story, the order of things and the drawing
  onofre/              # onofre.exe: the story and the lines of the map
  ansi.ts              # the pages as terminal text
content/content.json   # the copy, generated
design/                # the HTML prototype, its critiques, the handoff to this app and the checker of the 3D scene
scripts/               # content build, SEO check, parity and performance tools
tests/                 # unit (Vitest) and end-to-end (Playwright)
```

## Tools

This application uses the following open-source packages:

##### Core ones.

- [Next](https://nextjs.org/) (Framework, using the App Router)
- [React](https://react.dev/) (UI library)
- [TypeScript](https://www.typescriptlang.org/) (Strongly typed programming language that builds on JavaScript)

##### Interface

- [@niloodev/frog-ui](https://frog-ui.niloo.dev) (My retro terminal design system for React: windows, terminal, charts, the CRT reveal)
- [three.js](https://threejs.org/) (The 3D scene, loaded only on demand)

##### Agents

- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk) and [Zod](https://zod.dev/) (The MCP server and the limits of its input)

##### Analytics

- [Vercel Analytics](https://vercel.com/analytics) (Privacy-friendly traffic analytics)
- [Vercel Speed Insights](https://vercel.com/docs/speed-insights) (Real-user performance metrics)

##### Tests and tooling

- [Vitest](https://vitest.dev/) and [Playwright](https://playwright.dev/) with [axe](https://github.com/dequelabs/axe-core) (unit, end-to-end and accessibility tests)
- [ESLint](https://eslint.org/) (Javascript [linter](https://sourcelevel.io/blog/what-is-a-linter-and-why-your-team-should-use-it))

## License

The code is under the [MIT license](LICENSE). The rest is mine and stays out of it: the texts of the site (`content/`), my photo, my name and brand mark, and the images of the projects (`public/`). Use the code as you like, and put your own story in it.

## Author

**made by niloodev | Ezequiel Nilo**

**ANY TIPS OR FEEDBACK IS HIGHLY APPRECIATED! 🐸**

---
