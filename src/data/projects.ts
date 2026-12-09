export type Project = {
  slug: string;
  title: string;
  outcome: string; // one-line, outcome-framed (not a feature list)
  tags: string[];
  links: { label: string; href: string }[];
  hasCaseStudy: boolean;
  status?: "in-progress";
  kicker?: string; // small context line
};

export const GITHUB = "https://github.com/HarshithNayakaL";
/** This site's own repository: AGENTS.md and the Agent Plugins manifest live there. */
export const SITE_REPO = `${GITHUB}/My-Portfolio`;
export const LINKEDIN =
  "https://www.linkedin.com/in/harshithnayakal";
export const EMAIL = "harshith28124@gmail.com";
export const NAME = "Harshith Nayaka L";
/** Submissions go through Web3Forms when a key is set; otherwise the form
 *  falls back to a prefilled mailto. Set VITE_WEB3FORMS_KEY in the env. */
export const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as
  | string
  | undefined;

/** Ordered by how distinctive the work is, not by date: the grid, the case
 *  study nav, the API and the A2A agent all list projects in this order.
 *  OpenReachOut leads (the largest build, still growing), then Octo and
 *  Maestro; the compact automations and the front-end prototype sit lower. */
export const projects: Project[] = [
  {
    slug: "openreachout",
    title: "OpenReachOut",
    kicker: "Agentic B2B outreach, one Rust core",
    outcome:
      "Describe who you want to reach, or paste one LinkedIn profile: agents find the people, their emails and phones, score the fit, research the company and draft openers that cite a real post. Every paid step waits for your confirmation and a spending ceiling, and nothing is ever sent for you.",
    tags: ["Rust + WebAssembly", "Cloudflare Workers", "LinkedIn lookup", "Agent workflow"],
    links: [
      { label: "Live app", href: "https://openreachout.harshith29124.workers.dev/" },
      { label: "GitHub", href: "https://github.com/HarshithNayakaL/openreachout" },
    ],
    hasCaseStudy: true,
    status: "in-progress",
  },
  {
    slug: "octo",
    title: "Octo",
    kicker: "Multi-agent research workspace",
    outcome:
      "Multi-agent research on the live web with cited reports it checks itself, and a Gemini Live voice assistant that sets up research but never starts it.",
    tags: ["OpenAI Agents API", "Multi-agent", "Voice AI", "Cited research"],
    links: [
      { label: "Live site", href: "https://octo-agents.vercel.app/" },
      { label: "GitHub", href: "https://github.com/HarshithNayakaL/octo" },
    ],
    hasCaseStudy: true,
  },
  {
    slug: "maestro",
    title: "Maestro",
    kicker: "Multi-model LLM orchestration",
    outcome:
      "A glass-box engine that routes one task across free LLMs — conductor, thinker, worker, verifier — and returns a single verified answer with a full decision-log of every step.",
    tags: ["LLM orchestration", "Verifier gates", "FastAPI", "Decision-log"],
    links: [
      { label: "Live site", href: "https://maestro-psi-neon.vercel.app/" },
      { label: "GitHub", href: "https://github.com/HarshithNayakaL/Maestro" },
    ],
    hasCaseStudy: true,
  },
  {
    slug: "spectra",
    title: "SPECTRA",
    kicker: "AI search visibility audit",
    outcome:
      "Asks AI the questions your buyers ask and shows whether your site is in the answer \u2014 then traces what a model actually understood about the site, and at which stage a fact disappeared. The model emits typed observations; a deterministic engine does the scoring.",
    tags: ["AEO", "Rust crawler", "Gemini", "Deterministic scoring"],
    links: [
      { label: "Live", href: "https://spectra-ai-aeo.vercel.app/" },
      { label: "GitHub", href: "https://github.com/HarshithNayakaL/spectra" },
    ],
    hasCaseStudy: true,
  },
  {
    slug: "personal-os-mcp",
    title: "Personal MCP OS",
    kicker: "85-tool local execution layer",
    outcome:
      "Gives an MCP client real hands on a machine \u2014 filesystem, shell, Git, browser, Android \u2014 behind risk-based policy and one-use approvals a human has to grant.",
    tags: ["MCP", "Local-first", "Policy + approvals", "Kotlin + TypeScript"],
    links: [
      { label: "GitHub", href: "https://github.com/HarshithNayakaL/personal-os-mcp" },
    ],
    hasCaseStudy: true,
  },
  {
    slug: "cannon",
    title: "Cannon",
    kicker: "Multi-agent, not multi-task",
    outcome:
      "A daily-driver multi-agent assistant where each domain gets its own specialist — own persona, own tools, own retrieval scope, isolation enforced at the query, not by convention.",
    tags: ["Multi-agent", "RAG", "Provider fallback", "Next.js 16"],
    links: [
      { label: "Live site", href: "https://cannon-multi-agents.vercel.app" },
      {
        label: "GitHub",
        href: "https://github.com/HarshithNayakaL/cannon-multi-agents",
      },
    ],
    hasCaseStudy: true,
  },
  {
    slug: "brandforge",
    title: "BrandForge",
    kicker: "Self-verifying campaign engine",
    outcome:
      "Give it a brand's site and one product photo: it researches the brand, pins what can't change about the product, generates a six-shot campaign, then grades its own output and blocks what it can't safely fix.",
    tags: ["Multi-model", "Brand fidelity", "Self-verifying QA", "n8n"],
    links: [
      { label: "GitHub", href: "https://github.com/HarshithNayakaL/BrandForge" },
    ],
    hasCaseStudy: true,
  },
  {
    slug: "craftconnect",
    title: "CraftConnect",
    kicker: "Gen AI Exchange Hackathon 2025",
    outcome:
      "A multi-modal assistant that lets artisans run an online storefront by talking and showing, not typing.",
    tags: ["Voice + Vision", "Gemini", "Google Cloud", "Product lead"],
    links: [{ label: "GitHub", href: "https://github.com/HarshithNayakaL/craftconnect" }],
    hasCaseStudy: true,
  },
  {
    slug: "brand-audit-platform",
    title: "Multi-Brand Audit Platform",
    kicker: "Internal tooling, in production",
    outcome:
      "An internal audit platform a marketing team runs on across a multi-brand portfolio \u2014 real-browser crawling, and a score where every weight traces to something Google actually published.",
    tags: ["Internal tooling", "Playwright", "Defensible scoring", "Next.js"],
    links: [],
    hasCaseStudy: true,
  },
  {
    slug: "creative-ops-pipeline",
    title: "Creative-Ops Pipeline",
    kicker: "~90-node n8n workflow",
    outcome:
      "A multi-model content pipeline that turns a one-line brief into validated, on-brand output \u2014 tiered model routing, schema-constrained generation and QA gates, orchestrated across roughly ninety n8n nodes.",
    tags: ["n8n", "LLM orchestration", "Structured output", "QA gates"],
    links: [],
    hasCaseStudy: true,
  },
  {
    slug: "nova-ai",
    title: "Nova",
    kicker: "Cost-tiered model routing",
    outcome:
      "A chat app that scores every turn for difficulty and sends it to the smallest model that can carry it \u2014 lane, reasoning and cost stamped on every answer.",
    tags: ["Model routing", "Cost tiering", "Arbiter model", "Serverless"],
    links: [
      { label: "Live app", href: "https://custom-gpt-silk.vercel.app/" },
      { label: "GitHub", href: "https://github.com/HarshithNayakaL/nova" },
    ],
    hasCaseStudy: true,
  },
  {
    slug: "airtable-ai-company-briefs",
    title: "AI Company Briefs",
    kicker: "32-node n8n workflow",
    outcome:
      "Every morning, a ChatGPT brief on each company in an Airtable contact list, saved as its own Google Doc, with a Slack digest that links them all and names any company it couldn't finish.",
    tags: ["n8n", "Airtable", "OpenAI", "Google Docs + Slack"],
    links: [
      { label: "GitHub", href: "https://github.com/HarshithNayakaL/airtable-ai-company-briefs-n8n" },
    ],
    hasCaseStudy: true,
  },
  {
    slug: "youtube-scraper-google-sheets",
    title: "YouTube to Sheets Scraper",
    kicker: "24-node n8n workflow",
    outcome:
      "Search terms, videos, playlists and channels listed in a Google Sheet become one de-duplicated row per video, through the official YouTube Data API rather than a scraper that breaks.",
    tags: ["n8n", "YouTube Data API", "Google Sheets", "Idempotent writes"],
    links: [
      { label: "GitHub", href: "https://github.com/HarshithNayakaL/youtube-scraper-google-sheets-n8n" },
    ],
    hasCaseStudy: true,
  },
  {
    slug: "slack-weekly-report-bot",
    title: "Slack Weekly Report Bot",
    kicker: "n8n Slack bot + error alerts",
    outcome:
      "Posts the week's outreach numbers to a private Slack channel every Monday, and refuses to post stale weeks, half-filled rows or to a public channel.",
    tags: ["n8n", "Slack", "Google Sheets", "Data checks"],
    links: [
      { label: "GitHub", href: "https://github.com/HarshithNayakaL/slack-weekly-report-bot-n8n" },
    ],
    hasCaseStudy: true,
  },
  {
    slug: "replydesk",
    title: "ReplyDesk",
    kicker: "WhatsApp lead agent",
    outcome:
      "An interactive prototype of a WhatsApp lead agent: simulate an inbound lead and watch it get a first reply in ~8 seconds, with a live dashboard for the lead feed, pipeline, and response-time KPIs.",
    tags: ["WhatsApp", "Lead automation", "Real-time dashboard", "Agent"],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/HarshithNayakaL/Whatsapp-Agent-Dashboard",
      },
    ],
    hasCaseStudy: true,
  },
];

export const getProject = (slug: string) =>
  projects.find((p) => p.slug === slug);
