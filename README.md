<h1 align="center">
  <br>
     <img src="./app/icon.svg" alt="niloo.dev" width="20%">
  <br>
    niloo.dev
  <br>
</h1>

<h4 align="center">My open-source, terminal-themed developer portfolio with a real-time 3D scene, built with <a href="https://nextjs.org/" target="_blank">Next</a> and <a href="https://threejs.org/" target="_blank">Three.js</a>.</h4>

<p align="center">
  <a href="#about">About</a> •
  <a href="#setup">Setup</a> •
  <a href="#deployment">Deployment</a> •
  <a href="#structure">Structure</a> •
  <a href="#tools">Tools</a> •
  <a href="#author">Author</a>
</p>

## About

- This is my personal portfolio (**Ezequiel Nilo / niloodev**), built around a retro terminal / pixel-art aesthetic.
- I made it fully **bilingual (EN / PT)**. All the content comes from a single source in `lib/content.ts`, and I switch it at runtime with a `useLocale` hook.
- I added a live **3D scene** rendered with Three.js: a GLB frog model that animates across the page, lazily loaded and disabled automatically for users with `prefers-reduced-motion`.
- I structured it as a section-based single page: `whoami`, `work`, `projects`, `stacks`, and `contact`, including a typed boot log and an interactive `whoami` terminal.
- I organized the code following the **Atomic Design** methodology (atoms → molecules → organisms).
- I kept it SEO ready out of the box — metadata, dynamic `robots.ts` and `sitemap.ts`.
- I instrumented it with **Vercel Analytics** and **Speed Insights**.

## Setup

- Follow the usual flow of a Next.js project.
- Node version 20 or above.
- Run (`npm install`) to install the packages.
- Use (`npm run dev`) to start the development server at [http://localhost:3000](http://localhost:3000).
- The page auto-updates as you edit files. Most content lives in `lib/content.ts`.
- If you want, you can run (`npm run build` with `npm run start`) to serve a production build locally.

```bash
npm install
npm run dev      # development
npm run build    # production build
npm run start    # serve the production build
npm run lint     # lint with ESLint
```

## Deployment

I built this as a standard Next.js app and deploy it on [Vercel](https://vercel.com/). Just push to your repository and import it, and no extra configuration is required. Any host that runs `next build` / `next start` works just as well.

## Structure

```
app/                 # Next.js App Router: layout, page, metadata, robots & sitemap
components/
  atoms/             # smallest building blocks (Chip, Cursor, LinkButton, …)
  molecules/         # composed UI (ProjectCard, LanguageBars, WhoamiTerminal, …)
  organisms/         # full sections (Hero, WorkSection, ContactSection, …)
  effects/           # Three.js scene, background FX and the 3D frog
  hooks/             # shared React hooks (useLocale, …)
lib/content.ts       # single bilingual source of truth for all site content
public/              # static assets, including the .glb 3D model
```

## Tools

This application uses the following open-source packages:

##### Core ones.

- [Next](https://nextjs.org/) (Framework, using the App Router)
- [React](https://react.dev/) (UI library)
- [TypeScript](https://www.typescriptlang.org/) (Strongly typed programming language that builds on JavaScript)

##### 3D & Visuals

- [Three.js](https://threejs.org/) (WebGL 3D rendering for the interactive frog scene)

##### Stylization.

- [Tailwind CSS](https://tailwindcss.com/) (Utility-first CSS framework, v4)
- [Google Fonts](https://fonts.google.com/) (JetBrains Mono, VT323 and Silkscreen for the terminal look)

##### Analytics

- [Vercel Analytics](https://vercel.com/analytics) (Privacy-friendly traffic analytics)
- [Vercel Speed Insights](https://vercel.com/docs/speed-insights) (Real-user performance metrics)

##### Code formatter, and other environment development tools.

- [ESLint](https://eslint.org/) (Javascript [linter](https://sourcelevel.io/blog/what-is-a-linter-and-why-your-team-should-use-it))

## Author

**made by niloodev | Ezequiel Nilo**

**ANY TIPS OR FEEDBACK IS HIGHLY APPRECIATED! 🐸**

---
