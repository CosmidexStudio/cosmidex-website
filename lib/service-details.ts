import type { ServiceGlyph } from "./services";

/**
 * Long-form content for the /services/<slug> pages.
 * Kept apart from lib/services.ts so client components that list the services
 * don't ship this text to the browser.
 *
 * Answers marked `confirm: true` state a business policy (ownership, support,
 * how we take on work). Check them against how COSMIDEX actually operates.
 */

export type ServiceDetail = {
  /** Used in <title>, worded the way people search. */
  seoTitle: string;
  /** Meta description, around 150 characters. */
  description: string;
  lede: string;
  builds: { title: string; body: string }[];
  process: { title: string; body: string }[];
  stack: { label: string; items: string }[];
  faqs: { q: string; a: string; confirm?: boolean }[];
};

export const serviceDetails: Record<ServiceGlyph, ServiceDetail> = {
  software: {
    seoTitle: "Software Engineering Services",
    description:
      "Custom software, APIs and cloud platforms engineered for correctness, scale and long-term maintainability. COSMIDEX builds backend systems for teams worldwide.",
    lede: "Custom backends, APIs and platforms for products that have outgrown their first version, or that need to be built properly the first time. We design for correctness first, then for the load, data and team size you expect next year.",
    builds: [
      {
        title: "Custom backend systems",
        body: "Business logic, data models and services built around how your organisation actually works, not around a template.",
      },
      {
        title: "APIs and integrations",
        body: "Documented REST and GraphQL APIs, plus integrations with payment providers, CRMs, ERPs and other third-party systems.",
      },
      {
        title: "Cloud infrastructure",
        body: "Infrastructure as code, CI/CD pipelines and environments you can rebuild from scratch, on AWS, Google Cloud or Vercel.",
      },
      {
        title: "Data pipelines",
        body: "Ingestion, transformation and reporting pipelines that can be rerun safely and leave an audit trail.",
      },
      {
        title: "Modernising legacy systems",
        body: "Adding tests, extracting services and migrating step by step, without a risky all-at-once rewrite.",
      },
    ],
    process: [
      {
        title: "Understand the domain",
        body: "We map the data, the rules and the ways things fail before choosing an architecture.",
      },
      {
        title: "Design the system",
        body: "A written architecture: components, data flow, tradeoffs and what we're deliberately leaving out.",
      },
      {
        title: "Build in slices",
        body: "Tested increments deployed to a real environment from the first weeks, so you see working software, not status reports.",
      },
      {
        title: "Hand over cleanly",
        body: "Documentation, runbooks and monitoring, so your team can run and extend the system without us.",
      },
    ],
    stack: [
      { label: "Languages", items: "TypeScript, Node.js, Python, Go" },
      { label: "Data", items: "PostgreSQL, Redis, queues and event streams" },
      { label: "Cloud", items: "AWS, Google Cloud, Docker, Terraform" },
      { label: "Quality", items: "Automated tests, CI/CD, logging and monitoring" },
    ],
    faqs: [
      {
        q: "Can you work on an existing codebase?",
        a: "Yes. We start with a short review of the code, infrastructure and deployment process, and tell you plainly what's worth keeping before proposing changes.",
        confirm: true,
      },
      {
        q: "Who owns the code?",
        a: "You do. Code, infrastructure and accounts are created under your organisation, or transferred to it at handover.",
        confirm: true,
      },
      {
        q: "Do you support the system after launch?",
        a: "We can stay on for maintenance and further development, or hand over to your own team with documentation and a walkthrough. It's your choice.",
        confirm: true,
      },
    ],
  },

  web: {
    seoTitle: "Web Development Services",
    description:
      "Fast, accessible websites and web applications built with Next.js and React. COSMIDEX builds marketing sites, web apps and headless CMS platforms for teams worldwide.",
    lede: "Websites and web applications that load fast, work for everyone and are easy for your team to update. We build on Next.js and React, and judge the result by how it performs for real visitors, not by how it looks in a demo.",
    builds: [
      {
        title: "Marketing websites",
        body: "Company and product sites on a headless CMS, so your team can publish without waiting for a developer.",
      },
      {
        title: "Web applications",
        body: "Dashboards, customer portals and internal tools with sign-in, roles and live data.",
      },
      {
        title: "E-commerce",
        body: "Storefronts on headless commerce platforms, built to stay fast on mobile connections.",
      },
      {
        title: "Speed and accessibility fixes",
        body: "Audits and fixes for Core Web Vitals and WCAG accessibility on a site you already have.",
      },
      {
        title: "Migrations",
        body: "Moving from WordPress or an older stack to a modern framework, carrying redirects and metadata across to protect search rankings.",
      },
    ],
    process: [
      {
        title: "Content and structure",
        body: "We start with what each page has to achieve and the content it needs, before any visual design.",
      },
      {
        title: "Prototype in code",
        body: "Layouts and interactions are built in real code early, so what you approve is what gets launched.",
      },
      {
        title: "Build and measure",
        body: "Every release is checked for load speed, accessibility and search basics before it goes live.",
      },
      {
        title: "Launch and hand over",
        body: "Analytics, redirects and CMS training are part of the launch, not an afterthought.",
      },
    ],
    stack: [
      { label: "Frameworks", items: "Next.js, React, TypeScript" },
      { label: "Styling", items: "Tailwind CSS, Motion" },
      { label: "Content", items: "Headless CMS such as Sanity, Contentful or Payload" },
      { label: "Hosting", items: "Vercel, Cloudflare" },
    ],
    faqs: [
      {
        q: "Will our team be able to edit the site?",
        a: "Yes. Content lives in a CMS your team can use without touching code, and we walk them through it at launch.",
      },
      {
        q: "Do you handle SEO?",
        a: "Technical SEO is built in: page titles, structured data, sitemaps, fast loading and clean addresses. Content writing and link building are not part of what we offer.",
        confirm: true,
      },
      {
        q: "Can you redesign our existing site?",
        a: "Yes. We can rebuild it on a new stack or improve what you have, depending on which gives you more for the budget.",
      },
    ],
  },

  mobile: {
    seoTitle: "Mobile App Development",
    description:
      "iOS and Android app development with React Native. COSMIDEX builds fast, offline-ready mobile apps with reliable release pipelines, for teams worldwide.",
    lede: "iOS and Android apps that feel native, keep working on a bad connection and can be updated every week without drama. We use React Native for one shared codebase, and native code where the platform calls for it.",
    builds: [
      {
        title: "Consumer apps",
        body: "Apps for the App Store and Google Play, with onboarding, payments, notifications and analytics.",
      },
      {
        title: "Companion apps",
        body: "A mobile version of your existing web product, sharing its API and design system.",
      },
      {
        title: "Field and operations apps",
        body: "Offline-first apps for teams in warehouses, on sites or on the road, which sync when a connection returns.",
      },
      {
        title: "Payments and subscriptions",
        body: "In-app purchases and subscriptions on both stores, with receipts checked on the server.",
      },
      {
        title: "App rescue",
        body: "Stabilising an existing app: crash fixes, performance work and a release process you can rely on.",
      },
    ],
    process: [
      {
        title: "Scope the first release",
        body: "We agree the smallest version worth putting in people's hands, and what waits for later.",
      },
      {
        title: "Prototype on real phones",
        body: "Clickable builds on devices early, because an interaction feels different in the hand than on a monitor.",
      },
      {
        title: "Release from the start",
        body: "Automated builds and test releases through TestFlight and Google Play internal testing from the first weeks.",
      },
      {
        title: "Store launch",
        body: "We prepare the store listings, respond to review feedback and watch crash reports after release.",
      },
    ],
    stack: [
      { label: "Apps", items: "React Native, Expo, TypeScript" },
      { label: "Native", items: "Swift and Kotlin, where needed" },
      { label: "Data", items: "Offline storage and sync, push notifications" },
      { label: "Release", items: "Automated builds, TestFlight, Google Play Console" },
    ],
    faqs: [
      {
        q: "Native or cross-platform?",
        a: "For most products, React Native gives you both platforms from one codebase at close to native quality. We'll tell you if your app is one of the cases where fully native code is the better choice.",
      },
      {
        q: "Do you publish the app to the stores?",
        a: "Yes. We prepare the listings and submissions, and publish under your own developer accounts so the app stays yours.",
        confirm: true,
      },
      {
        q: "Can you take over an app another team built?",
        a: "Yes. We review the code, crash reports and release setup first, and give you an honest assessment before committing to changes.",
        confirm: true,
      },
    ],
  },

  ai: {
    seoTitle: "AI & Automation Services",
    description:
      "AI integration and workflow automation: LLM features, retrieval, agents and automated processes, tested on your data and monitored in production. For teams worldwide.",
    lede: "Language models, retrieval and automation built into the workflows your team already uses. We start from a task worth automating, prove it works on your real data, and only then build it into production with monitoring and safeguards.",
    builds: [
      {
        title: "AI assistants",
        body: "Support, sales or internal assistants that answer from your own documents and systems, and show their sources.",
      },
      {
        title: "Document processing",
        body: "Extracting, classifying and checking data from invoices, contracts, forms and emails.",
      },
      {
        title: "Search across your knowledge",
        body: "One search over documents, tickets and wikis, so people find answers instead of asking around.",
      },
      {
        title: "Workflow automation",
        body: "Connecting your tools and automating multi-step processes, with a person checking the steps that need judgement.",
      },
      {
        title: "AI features in your product",
        body: "Summaries, drafting, classification and recommendations added to an app you already have.",
      },
    ],
    process: [
      {
        title: "Pick the right task",
        body: "We look for work that is frequent, well defined and costly to do by hand, and say so if AI isn't the right tool.",
      },
      {
        title: "Test on your data",
        body: "A small set of your own real examples to score against, so quality is measured rather than guessed.",
      },
      {
        title: "Build with safeguards",
        body: "Access controls, fallbacks, human review where it matters, and a log of every model call.",
      },
      {
        title: "Monitor and improve",
        body: "Tracking of accuracy, cost and response time, so you know how it performs after launch.",
      },
    ],
    stack: [
      { label: "Models", items: "OpenAI, Anthropic and open-weight models" },
      { label: "Retrieval", items: "Vector search, PostgreSQL with pgvector" },
      { label: "Orchestration", items: "Agents, tool use, background queues" },
      { label: "Quality", items: "Evaluation sets, tracing, cost tracking" },
    ],
    faqs: [
      {
        q: "Is our data used to train AI models?",
        a: "We use providers and settings that don't train on your data, and can keep everything inside your own cloud account when that's required.",
        confirm: true,
      },
      {
        q: "What happens when the AI gets something wrong?",
        a: "We plan for it: answers cite their sources, unclear cases go to a person, and decisions are logged so mistakes can be found and fixed.",
      },
      {
        q: "Do we need a lot of data to start?",
        a: "Usually not. Most projects start from your existing documents and a few dozen real examples to test against.",
      },
    ],
  },

  saas: {
    seoTitle: "SaaS Development",
    description:
      "SaaS product development from MVP to scale: multi-tenant architecture, subscriptions and billing, analytics and admin tools. COSMIDEX builds for founders and teams worldwide.",
    lede: "Software-as-a-service products, from the first version to the one that has to scale. We build the parts every SaaS needs, such as accounts, teams, billing and permissions, properly, so your time goes into what makes your product different.",
    builds: [
      {
        title: "MVPs",
        body: "A focused first version that real customers can sign up for and pay for, to test the idea in the market.",
      },
      {
        title: "Multi-tenant platforms",
        body: "Organisations, teams, roles and separation of customer data, designed in from the start.",
      },
      {
        title: "Subscriptions and billing",
        body: "Plans, trials, usage-based pricing, invoices and tax, handled through Stripe.",
      },
      {
        title: "Admin and analytics",
        body: "Internal tools for supporting customers, and product analytics that show what people actually use.",
      },
      {
        title: "Scaling an existing product",
        body: "Performance, reliability and architecture work for when growth starts to strain the first version.",
      },
    ],
    process: [
      {
        title: "Define the core",
        body: "What does a customer pay for? We build that first and keep everything else to a minimum.",
      },
      {
        title: "Lay the foundations",
        body: "Sign-in, tenancy, billing and deployment, done once and done properly.",
      },
      {
        title: "Ship to real users early",
        body: "Put the product in front of paying users quickly and let what they do guide the next steps.",
      },
      {
        title: "Decide on evidence",
        body: "Analytics and feedback decide what gets built next, not the original feature list.",
      },
    ],
    stack: [
      { label: "Product", items: "Next.js, React, TypeScript" },
      { label: "Backend", items: "Node.js, PostgreSQL, background jobs" },
      { label: "Business", items: "Stripe, authentication providers, transactional email" },
      { label: "Insight", items: "Product analytics, error tracking" },
    ],
    faqs: [
      {
        q: "How long does an MVP take?",
        a: "It depends on the scope, which is why we agree it in writing first. After a short call you get a written proposal with scope, timeline and cost.",
      },
      {
        q: "Can you work with our in-house team?",
        a: "Yes. We can build alongside your engineers in a shared codebase from day one, and hand over fully when you're ready.",
        confirm: true,
      },
      {
        q: "Who owns the product?",
        a: "You do: the code, the data and every account.",
        confirm: true,
      },
    ],
  },

  uiux: {
    seoTitle: "UI/UX Design & Engineering",
    description:
      "UI/UX design and front-end engineering: product design, design systems, interaction and accessible interfaces, built exactly as designed. For teams worldwide.",
    lede: "Interface design and the code behind it, done by the same team. Designs are made from real components with real content, so what you approve is exactly what ships: accessible, consistent and fast.",
    builds: [
      {
        title: "Product design",
        body: "User flows, wireframes and finished interfaces for web and mobile products.",
      },
      {
        title: "Design systems",
        body: "Colours, type, components and documentation in Figma and in code, kept in step with each other.",
      },
      {
        title: "Interaction and motion",
        body: "Transitions and small interactions that explain what's happening, rather than just decorate.",
      },
      {
        title: "Accessibility",
        body: "Interfaces that meet WCAG 2.2 AA for contrast, keyboard use and screen readers from the start.",
      },
      {
        title: "UX reviews",
        body: "An expert review of an existing product, with a prioritised list of what to fix first.",
      },
    ],
    process: [
      {
        title: "Understand the users",
        body: "Who uses it, what they're trying to get done and where they get stuck today.",
      },
      {
        title: "Structure before style",
        body: "Flows and wireframes first, so the hard decisions are made before the visual ones.",
      },
      {
        title: "Design with real components",
        body: "Finished designs built from a component system and tested as clickable prototypes.",
      },
      {
        title: "Build it exactly",
        body: "The same team turns the designs into production code, so nothing is lost in a handoff.",
      },
    ],
    stack: [
      { label: "Design", items: "Figma, interactive prototypes" },
      { label: "Code", items: "React, Tailwind CSS, Storybook" },
      { label: "Motion", items: "Motion, CSS animation" },
      { label: "Quality", items: "Accessibility testing, visual regression tests" },
    ],
    faqs: [
      {
        q: "Do you only design, or build too?",
        a: "Both, and we recommend it: one team designing and building avoids the gaps that appear when designs pass to another team. We can deliver design only if you have your own developers.",
        confirm: true,
      },
      {
        q: "Can you work with our existing brand?",
        a: "Yes. We work within your brand guidelines, or extend them into a full interface system if they only cover the logo and colours.",
      },
      {
        q: "Do you test designs with users?",
        a: "We can run short usability tests on prototypes with a handful of your users before anything is built.",
        confirm: true,
      },
    ],
  },
};
