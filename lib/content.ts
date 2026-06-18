export type Locale = "en" | "pt";

export type Bilingual = Record<Locale, string>;

export const SITE = {
  name: "Ezequiel Nilo",
  handle: "niloo",
  alias: "niloodev",
  role: { en: "Fullstack Software Developer", pt: "Desenvolvedor de Software Fullstack" } as Bilingual,
  url: "https://niloo.dev",
  email: "niloodev@gmail.com",
  location: "Brodowski / São Paulo, BR",
  github: "https://github.com/niloodev",
  linkedin: "https://linkedin.com/in/ezeqnilo",
  years: 5,
  repos: 17,
};

export const NAV: { href: string; label: string }[] = [
  { href: "#whoami", label: "whoami" },
  { href: "#work", label: "work" },
  { href: "#projects", label: "projects" },
  { href: "#stacks", label: "stacks" },
  { href: "#contact", label: "contact" },
];

export const HERO = {
  tagline: {
    en: "FULLSTACK SOFTWARE DEVELOPER",
    pt: "DESENVOLVEDOR DE SOFTWARE FULLSTACK",
  } as Bilingual,
  intro: {
    en: "I build scalable systems and micro-frontends across web and mobile, turning complex problems into clean, reliable software.",
    pt: "Construo sistemas escaláveis e micro-frontends para web e mobile, transformando problemas complexos em software limpo e confiável.",
  } as Bilingual,
};

export const BOOT_LINES: Bilingual[] = [
  { en: "> booting niloo_ ...... ok", pt: "> inicializando niloo_ ...... ok" },
  { en: "> mounting experience ...... ok", pt: "> montando experiência ...... ok" },
  { en: "> loading projects ...... ok", pt: "> carregando projetos ...... ok" },
  { en: "> ready_", pt: "> pronto_" },
];

export type Panel = { key: string; label: Bilingual; text: Bilingual };

export const PANELS: Panel[] = [
  {
    key: "about",
    label: { en: "about", pt: "sobre" },
    text: {
      en: "Software developer driven by building scalable solutions and navigating complex systems, real-world impact over mere implementation. Over 5+ years and 20+ projects, I've shipped everything from fast MVPs to large-scale platforms across frontend, backend and mobile. I grew from PHP and Moodle beginnings into a Tech Lead setting engineering standards across React and Vue teams, and today work as a Fullstack Developer at Veloe, modernizing a payments app where a hybrid-native architecture meets distributed web systems. I care about clean architecture, reliability in production, and code that holds up as teams and systems scale.",
      pt: "Desenvolvedor de software movido por construir soluções escaláveis e navegar sistemas complexos, impacto real acima da mera implementação. Em mais de 5 anos e 20+ projetos, entreguei de MVPs rápidos a plataformas de larga escala em frontend, backend e mobile. Evoluí dos primórdios em PHP e Moodle até atuar como Tech Lead definindo padrões de engenharia em times React e Vue, e hoje trabalho como Desenvolvedor Fullstack na Veloe, modernizando um app de pagamentos onde uma arquitetura híbrida nativa encontra sistemas web distribuídos. Me importo com arquitetura limpa, confiabilidade em produção e código que se sustenta conforme times e sistemas crescem.",
    },
  },
  {
    key: "build",
    label: { en: "what I build", pt: "o que eu construo" },
    text: {
      en: "I design and evolve distributed systems and micro-frontends (Single-SPA, module federation) across React, Angular and Vue, with MVC backends in Node.js, NestJS and Spring Boot exposing REST and GraphQL APIs. On mobile I build with Flutter and React Native, bridging to native Android (Android SDK) and iOS (Swift) through Platform Channels for true cross-platform communication. Cloud and infrastructure run on AWS, DynamoDB, Docker, Kubernetes/EKS, with Dynatrace for observability and CI/CD pipelines for delivery. I also build MCP servers (JSON-RPC 2.0) to wire AI tooling like Claude and Cursor into real engineering workflows.",
      pt: "Projeto e evoluo sistemas distribuídos e micro-frontends (Single-SPA, module federation) em React, Angular e Vue, com backends MVC em Node.js, NestJS e Spring Boot expondo APIs REST e GraphQL. No mobile construo com Flutter e React Native, fazendo a ponte com Android nativo (Android SDK) e iOS (Swift) via Platform Channels para comunicação cross-platform de verdade. Cloud e infraestrutura na AWS, DynamoDB, Docker, Kubernetes/EKS, com Dynatrace para observabilidade e pipelines de CI/CD para entrega. Também construo MCP servers (JSON-RPC 2.0) para integrar ferramentas de IA como Claude e Cursor a fluxos reais de engenharia.",
    },
  },
];

export type SpokenLanguage = { name: string; level: Bilingual; pct: number; warn?: boolean };

export const SPOKEN: SpokenLanguage[] = [
  { name: "Português", level: { en: "Native", pt: "Nativo" }, pct: 100 },
  { name: "English", level: { en: "Full Professional", pt: "Profissional Pleno" }, pct: 90 },
  { name: "Español", level: { en: "Limited", pt: "Limitado" }, pct: 45, warn: true },
];

export type Role = {
  title: Bilingual;
  client?: string;
  period: string;
  dur?: string;
  current?: boolean;
  promo?: boolean;
  description: Bilingual;
  highlights: Bilingual[];
  tags: string[];
};

export type Company = {
  name: string;
  mono: string;
  kind: Bilingual;
  period: string;
  dur: string;
  location: string;
  roles: Role[];
};

export const WORK: Company[] = [
  {
    name: "Prezensa",
    mono: "PZ",
    kind: {
      en: "Prezensa People Tech, IT consultancy (formerly ESX)",
      pt: "Prezensa People Tech, Consultoria de TI (ex-ESX)",
    },
    period: "Jul 2024, Present",
    dur: "1y 11m",
    location: "São Paulo, BR",
    roles: [
      {
        title: { en: "Fullstack Developer", pt: "Desenvolvedor Fullstack" },
        client: "@ Veloe",
        period: "Feb 2025, Present",
        dur: "1y 5m",
        current: true,
        promo: true,
        description: {
          en: "Promoted and moved to Veloe to modernize its mobile app inside a hybrid native architecture, Flutter modules talking to Swift & Android through Platform Channels.",
          pt: "Promovido e movido para a Veloe para modernizar o app mobile numa arquitetura híbrida nativa, módulos Flutter conversando com Swift & Android via Platform Channels.",
        },
        highlights: [
          {
            en: "Bridged Flutter to native (Swift / Android) via EventChannel & Platform Channels for real cross-platform comms",
            pt: "Conectei Flutter ao nativo (Swift / Android) via EventChannel & Platform Channels para comunicação cross-platform real",
          },
          {
            en: "Hunted down and fixed Firebase auth-caching incidents and Yuno payment-flow failures in production",
            pt: "Investiguei e corrigi incidentes de cache de auth no Firebase e falhas no fluxo de pagamento Yuno em produção",
          },
          {
            en: "Built the VBO web portal (tag / identifier management) with Angular + Spring Boot as a micro-frontend",
            pt: "Construí o portal web VBO (gestão de tags / identificadores) com Angular + Spring Boot como micro-frontend",
          },
          {
            en: "Owned refund and debit/credit consistency across the payment stack",
            pt: "Responsável pela consistência de estorno e débito/crédito em toda a stack de pagamento",
          },
        ],
        tags: ["Flutter", "Spring Boot", "Angular", "React", "Node.js", "GraphQL", "Firebase", "Micro-Frontend", "AWS", "Dynatrace"],
      },
      {
        title: { en: "Frontend Developer", pt: "Desenvolvedor Frontend" },
        client: "@ Alelo · PedePronto",
        period: "Jul 2024, Feb 2025",
        dur: "8m",
        description: {
          en: "First allocation through the consultancy: integrated the PedePronto statement app into Alelo's EC Portal using a Single-SPA micro-frontend architecture.",
          pt: "Primeira alocação pela consultoria: integrei o app de extrato PedePronto ao Portal EC da Alelo usando arquitetura de micro-frontend Single-SPA.",
        },
        highlights: [
          {
            en: "Embedded a standalone React app into the host shell with Single-SPA & module federation",
            pt: "Embuti um app React standalone na shell host com Single-SPA & module federation",
          },
          {
            en: "Resolved tricky Axios vs RTK-Query scope conflicts across federated modules",
            pt: "Resolvi conflitos delicados de escopo entre Axios e RTK-Query entre módulos federados",
          },
          {
            en: "Wired MSW for reliable integration testing of the statement flows",
            pt: "Configurei MSW para testes de integração confiáveis dos fluxos de extrato",
          },
        ],
        tags: ["Single-SPA", "React", "Webpack", "TypeScript", "Alelo DS", "TDD", "Firebase", "EKS", "Kubernetes"],
      },
    ],
  },
  {
    name: "OKN",
    mono: "OKN",
    kind: { en: "Software studio", pt: "Software house" },
    period: "2022, Jul 2024",
    dur: "~2y",
    location: "São Paulo, BR",
    roles: [
      {
        title: { en: "Tech Lead", pt: "Tech Lead" },
        period: "Aug 2023, Jul 2024",
        dur: "1y",
        promo: true,
        description: {
          en: "Led teams and set the coding standards across a wide React + Vue stack, including Flutter work for Grupo Santa Joana.",
          pt: "Liderei times e defini os padrões de código em uma ampla stack React + Vue, incluindo trabalho em Flutter para o Grupo Santa Joana.",
        },
        highlights: [
          {
            en: "Set engineering standards and reviewed code across React (Next / Remix / Vite) and Vue projects",
            pt: "Defini padrões de engenharia e revisei código em projetos React (Next / Remix / Vite) e Vue",
          },
          {
            en: "Shipped with TypeScript, GraphQL, Docker/Redis, Storybook, Material UI / Radix / Mantine, Tailwind",
            pt: "Entreguei com TypeScript, GraphQL, Docker/Redis, Storybook, Material UI / Radix / Mantine, Tailwind",
          },
          {
            en: "Delivered Flutter app work for Grupo Santa Joana",
            pt: "Entreguei trabalho de app Flutter para o Grupo Santa Joana",
          },
        ],
        tags: ["Next.js", "Vue", "TypeScript", "GraphQL", "Docker", "Redis", "Storybook", "Tailwind", "Flutter"],
      },
      {
        title: { en: "Web Developer", pt: "Desenvolvedor Web" },
        period: "2022, 2023",
        dur: "~1y",
        description: {
          en: "Built marketing sites and web apps, mainly on WordPress and Next.js.",
          pt: "Construí sites institucionais e web apps, principalmente em WordPress e Next.js.",
        },
        highlights: [
          {
            en: "Delivered headless WordPress and Next.js builds for clients",
            pt: "Entreguei builds headless WordPress e Next.js para clientes",
          },
          {
            en: "Sharpened the day-to-day craft: React, Sass and clean component structure",
            pt: "Afiei o ofício do dia a dia: React, Sass e estrutura de componentes limpa",
          },
        ],
        tags: ["WordPress", "Next.js", "React", "Sass", "JavaScript"],
      },
      {
        title: { en: "Intern", pt: "Estagiário" },
        period: "2022",
        description: {
          en: "First professional steps into modern frontend development.",
          pt: "Primeiros passos profissionais no frontend moderno.",
        },
        highlights: [],
        tags: ["HTML/CSS/JS", "React"],
      },
    ],
  },
  {
    name: "AMPFY",
    mono: "AM",
    kind: { en: "Digital agency", pt: "Agência digital" },
    period: "Oct, Dec 2023",
    dur: "3m",
    location: "São Paulo, BR",
    roles: [
      {
        title: { en: "CRO Developer", pt: "Desenvolvedor CRO" },
        client: "@ Veloe",
        period: "Oct, Dec 2023",
        dur: "3m",
        description: {
          en: "Built the Veloe corporate site, purchase flow and blog, plus a live event panel for BGS 2023.",
          pt: "Construí o site institucional, fluxo de compra e blog da Veloe, além de um painel ao vivo para a BGS 2023.",
        },
        highlights: [
          {
            en: "Developed corporate site, purchase funnel and headless blog",
            pt: "Desenvolvi site institucional, funil de compra e blog headless",
          },
          {
            en: "Built the BGS 2023 Bauducco stand panel: Redis, React, Webpack, Instagram API, Framer Motion",
            pt: "Construí o painel do stand Bauducco na BGS 2023: Redis, React, Webpack, Instagram API, Framer Motion",
          },
        ],
        tags: ["React", "Next.js", "Headless WordPress", "Redis", "Framer Motion"],
      },
    ],
  },
  {
    name: "Vieira Feng Shui",
    mono: "VF",
    kind: { en: "Consultancy · first job", pt: "Consultoria · primeiro emprego" },
    period: "Apr 2019, Feb 2021",
    dur: "1y 11m",
    location: "São Paulo, BR",
    roles: [
      {
        title: { en: "PHP Developer", pt: "Desenvolvedor PHP" },
        period: "Apr 2019, Feb 2021",
        dur: "1y 11m",
        description: {
          en: "Where it all started, the foundations of web development.",
          pt: "Onde tudo começou, as fundações do desenvolvimento web.",
        },
        highlights: [
          {
            en: "Built and maintained Moodle-based learning platforms",
            pt: "Construí e mantive plataformas de ensino baseadas em Moodle",
          },
          {
            en: "Laid down the fundamentals: PHP, React, HTML/CSS/JS and MySQL",
            pt: "Fixei os fundamentos: PHP, React, HTML/CSS/JS e MySQL",
          },
        ],
        tags: ["PHP", "Moodle", "React", "MySQL"],
      },
    ],
  },
];

export type Accent = "green" | "blue";

export type Featured = {
  key: string;
  repo: string;
  img: string;
  round?: boolean;
  name: string;
  accent: Accent;
  star: string;
  favorite?: boolean;
  tag: Bilingual;
  description: Bilingual;
  repos: { name: string; note: Bilingual }[];
  stacks: string[];
};

export const FEATURED: Featured[] = [
  {
    key: "vee",
    repo: "vee",
    img: "/frog-mark.svg",
    round: false,
    name: "vee",
    accent: "green",
    star: "★ 1",
    tag: {
      en: "the design system you're looking at right now ✦",
      pt: "o design system que você está vendo agora ✦",
    },
    description: {
      en: "A personal library and journal for two domains that share one space: Media (series, films, podcasts and video series) with progress tracking, and Games, a launcher-style collection where each title is Native or Emulated. Built as the token-driven design system rendering this page: VT323 + JetBrains Mono + Silkscreen on a phosphor-green terminal palette, CRT boot splash, blueprint grids and scanlines. Tauri v2 + Next.js static export, React 19, Tailwind v4. 100% local and offline: no login, no server.",
      pt: "Uma biblioteca e diário pessoal para dois domínios que dividem um só espaço: Mídia (séries, filmes, podcasts e vídeos) com acompanhamento de progresso, e Games, uma coleção estilo launcher onde cada título é Nativo ou Emulado. Construído como o design system token-driven que renderiza esta página: VT323 + JetBrains Mono + Silkscreen numa paleta de terminal verde phosphor, boot CRT, grids de blueprint e scanlines. Tauri v2 + Next.js static export, React 19, Tailwind v4. 100% local e offline: sem login, sem servidor.",
    },
    repos: [],
    stacks: ["Tauri v2", "Next.js", "React 19", "Tailwind v4", "TypeScript"],
  },
  {
    key: "lycaria",
    repo: "lycaria-project",
    img: "/lycaria-icon.png",
    round: true,
    name: "lycaria-project",
    accent: "green",
    star: "★ multi-repo",
    favorite: true,
    tag: { en: "Online indie game · 3-repo ecosystem", pt: "Game indie online · ecossistema de 3 repos" },
    description: {
      en: "My favorite project, a full online indie game built as a three-part ecosystem, each repo versioned together. An authoritative real-time backend, a desktop launcher that handles auth and updates, and the Unity game client itself. Players log in through the launcher, which boots the game and connects to Colyseus rooms over WebSockets for real-time multiplayer.",
      pt: "Meu projeto favorito, um game indie online completo construído como um ecossistema de três partes, cada repo versionado em conjunto. Um backend autoritativo em tempo real, um launcher desktop que cuida de auth e updates, e o próprio cliente do jogo em Unity. Os jogadores entram pelo launcher, que inicia o jogo e conecta a salas Colyseus via WebSockets para multiplayer em tempo real.",
    },
    repos: [
      {
        name: "lycaria-project-server",
        note: { en: "Backend, Express + Colyseus + MongoDB, JWT + BCrypt", pt: "Backend, Express + Colyseus + MongoDB, JWT + BCrypt" },
      },
      {
        name: "lycaria-project-client",
        note: { en: "Launcher, Reactron (Electron + React)", pt: "Launcher, Reactron (Electron + React)" },
      },
      {
        name: "lycaria-project-game",
        note: { en: "Game, Unity (C#) URP, Colyseus client, Pixel Perfect", pt: "Game, Unity (C#) URP, cliente Colyseus, Pixel Perfect" },
      },
    ],
    stacks: ["Unity (C#)", "URP", "Colyseus", "WebSockets", "Express", "MongoDB", "Electron", "React", "JWT", "BCrypt"],
  },
  {
    key: "blocari",
    repo: "blocari-cms",
    img: "/blocari-icon.svg",
    round: false,
    name: "blocari-cms",
    accent: "blue",
    star: "★ 1",
    tag: { en: "Open-source block-based CMS", pt: "CMS open-source baseado em blocos" },
    description: {
      en: "An open-source, block-based CMS for visually building and editing pages, drag blocks onto a canvas, edit in place, publish. Built on Next.js with Server Actions, the Puck visual editor wired to Styled Components, and MongoDB persistence through Mongoose. Ships as a standalone Docker image or an embeddable API module.",
      pt: "Um CMS open-source baseado em blocos para construir e editar páginas visualmente, arraste blocos para o canvas, edite no lugar, publique. Construído em Next.js com Server Actions, o editor visual Puck integrado a Styled Components e persistência MongoDB via Mongoose. Entregue como imagem Docker standalone ou módulo de API embutível.",
    },
    repos: [],
    stacks: ["Next.js", "Server Actions", "Puck", "Styled Components", "MongoDB", "Mongoose", "Docker", "TypeScript"],
  },
];

export type Project = { glyph: string; name: string; stars: number; description: Bilingual; stacks: string[] };

export const PROJECTS: Project[] = [
  {
    glyph: "✅",
    name: "fullstack-task-app",
    stars: 3,
    description: {
      en: "A polished fullstack task manager: create, organize and track tasks with smooth motion throughout. Next.js + Material UI + TypeScript on the front, Firebase Auth and Firestore on the back, with ESLint and Prettier keeping the codebase tidy.",
      pt: "Um gerenciador de tarefas fullstack caprichado: crie, organize e acompanhe tarefas com animações suaves em tudo. Next.js + Material UI + TypeScript no front, Firebase Auth e Firestore no back, com ESLint e Prettier mantendo o código limpo.",
    },
    stacks: ["Next.js", "Material UI", "TypeScript", "Framer Motion", "Styled Components", "Firebase"],
  },
  {
    glyph: "🎬",
    name: "simple-animated-lp",
    stars: 0,
    description: {
      en: "An animated landing page built for the Cheesecake Lab challenge, focused on motion and structure. Next.js with static generation, Framer Motion transitions, Styled Components and a strict Atomic Design component hierarchy.",
      pt: "Uma landing page animada feita para o desafio da Cheesecake Lab, focada em movimento e estrutura. Next.js com geração estática, transições em Framer Motion, Styled Components e hierarquia de componentes em Atomic Design.",
    },
    stacks: ["Next.js", "SSG", "Framer Motion", "Styled Components", "Atomic Design"],
  },
  {
    glyph: "⛏️",
    name: "the_company_voyage",
    stars: 0,
    description: {
      en: "A curated Minecraft 1.21.1 NeoForge modpack and server, maintained with strict version control so every mod stays in lockstep across players. A study in dependency management and reproducible environments, applied to a game.",
      pt: "Um modpack e servidor curado de Minecraft 1.21.1 NeoForge, mantido com controle de versão rígido para cada mod ficar em sincronia entre os jogadores. Um estudo de gestão de dependências e ambientes reprodutíveis, aplicado a um jogo.",
    },
    stacks: ["Minecraft", "NeoForge", "Java", "Gradle"],
  },
  {
    glyph: "🚀",
    name: "codeleap-code-test",
    stars: 1,
    description: {
      en: "A CRUD network feed built for the CodeLeap code test: create, edit and delete posts with an optimistic UI. React + Redux for state, React Router for navigation, Axios for the API and Framer Motion for the transitions.",
      pt: "Um feed CRUD feito para o teste técnico da CodeLeap: criar, editar e deletar posts com UI otimista. React + Redux no estado, React Router na navegação, Axios na API e Framer Motion nas transições.",
    },
    stacks: ["React", "Redux", "React Router", "Axios", "Framer Motion", "TypeScript"],
  },
  {
    glyph: "🧮",
    name: "calc-challenge",
    stars: 1,
    description: {
      en: "A pixel-faithful calculator from a Frontend Mentor challenge, with theme switching and full keyboard support. Vanilla JavaScript, semantic HTML and hand-written CSS, fundamentals, done right.",
      pt: "Uma calculadora fiel ao design de um desafio Frontend Mentor, com troca de tema e suporte total ao teclado. JavaScript puro, HTML semântico e CSS escrito à mão, fundamentos, bem feitos.",
    },
    stacks: ["JavaScript", "HTML", "CSS"],
  },
  {
    glyph: "✊",
    name: "jankenpo-challenge",
    stars: 1,
    description: {
      en: "A rock-paper-scissors game from my early days, score tracking, a simple AI and a clean game loop. One of the first builds where it all started to click.",
      pt: "Um jogo de pedra-papel-tesoura dos meus primórdios, placar, IA simples e um game loop limpo. Um dos primeiros projetos onde tudo começou a fazer sentido.",
    },
    stacks: ["React", "JavaScript", "CSS"],
  },
];

export type StackGroup = {
  folder: string;
  color: "green" | "blue" | "yellow" | "magenta";
  items: string[];
};

export const STACKS: StackGroup[] = [
  { folder: "languages/", color: "green", items: ["JavaScript", "TypeScript", "Java", "Python", "C#", "PHP", "Dart"] },
  {
    folder: "frontend/",
    color: "blue",
    items: ["React", "React Native", "Next.js", "Vue", "Nuxt", "Angular", "Svelte", "Redux", "Flutter", "Sass", "Tailwind", "Material UI", "WordPress"],
  },
  { folder: "backend/", color: "green", items: ["Node.js", "NestJS", "Spring Boot", "GraphQL", "Express"] },
  { folder: "databases/", color: "yellow", items: ["PostgreSQL", "MongoDB", "MySQL", "Redis", "DynamoDB", "Firebase"] },
  { folder: "cloud & devops/", color: "blue", items: ["AWS", "GCP", "Docker", "Kubernetes/EKS", "Dynatrace", "CI/CD"] },
  { folder: "ai & mcp/", color: "magenta", items: ["MCP Servers", "JSON-RPC 2.0", "Claude", "Cursor", "Copilot", "Gemini"] },
];

export type ContactItem = { label: string; value: string; href?: string; color: "green" | "blue" | "yellow" };

export const CONTACTS: ContactItem[] = [
  { label: "EMAIL", value: "niloodev@gmail.com", href: "mailto:niloodev@gmail.com", color: "green" },
  { label: "GITHUB", value: "github.com/niloodev", href: "https://github.com/niloodev", color: "green" },
  { label: "LINKEDIN", value: "in/ezeqnilo", href: "https://linkedin.com/in/ezeqnilo", color: "blue" },
  { label: "LOC", value: "Brodowski / São Paulo, BR", color: "yellow" },
];

export const EDUCATION: { line: string }[] = [
  { line: "B.Sc. Computer Science, Universidade Paulista (2022 to 2025)" },
  { line: "ETEC, Systems Analysis & Dev (2019 to 2021)" },
];
