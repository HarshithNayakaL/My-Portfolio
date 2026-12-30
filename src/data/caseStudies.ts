export type PipelineNode = {
  id: string;
  label: string;
  detail?: string;
  kind?: "input" | "model" | "logic" | "gate" | "output";
};

export type PipelineStage = {
  title: string; // short column heading, e.g. "Capture"
  nodes: PipelineNode[];
};

export type HowItWorksItem = {
  title: string;
  body: string;
};

export type CaseStudy = {
  slug: string;
  title: string;
  outcome: string;
  kicker: string;
  meta: { label: string; value: string }[];
  /** Set while the work is unfinished: the note says exactly what is not yet
   *  done or verified, and is shown on the page and in its markdown twin.
   *  A per-study note rather than fixed wording, because the old fixed notice
   *  described one particular write-up and would have been false on any other.
   *  The project's card shows "In progress" when this is set (build-checked). */
  inProgress?: string;
  problem: string[];
  build: string[];
  pipeline: PipelineStage[];
  /** Replaces the default line above the pipeline diagram, which says every
   *  stage "assumes the model can be wrong" — false for a workflow with no
   *  model in it. */
  pipelineIntro?: string;
  howItWorks: HowItWorksItem[];
  results: { label: string; body: string }[];
  tech: string[];
  /** Search-result description, 120-160 characters. Written for the snippet
   *  rather than reusing `outcome`: that is prose for the page and its length
   *  swings from 99 to 213 characters, which search engines flag either way. */
  metaDescription: string;
  /** When the case study first appeared on this site: the author time of the
   *  commit that added it (git log -S on its slug). Stored, not computed at build,
   *  because Vercel builds from a shallow clone that would get it wrong.
   *  Feeds Article.datePublished and the visible "Published" line. */
  published: string;
  /** Replaces `kicker` where it means nothing to a search ("Flagship"): in
   *  the <title>, and in the page's eyebrow line, which is part of its <h1>. */
  searchKicker?: string;
  /** Questions people search for that this case study answers, shown on the
   *  page ("Questions this answers") and feeding its FAQPage schema, markdown
   *  twin, llms-full.txt and the API. Each answer states its answer in the
   *  first sentence and names the project and author, so a quoted passage
   *  stands on its own; every fact in it is taken from this case study. */
  questions?: { q: string; a: string }[];
  /** Real screenshot of the running product. Intrinsic size is the full
   *  capture; the page frames a preview of it, but the served file is whole
   *  so image search and AI surfaces get the entire thing. */
  shot?: { src: string; width: number; height: number; alt: string; /** 640px-wide copy for srcset */ small?: string };
  /** More screens of the product, shown as a stacked deck of cards. All are
   *  1600x1000 captures of the deployed app, so the deck never changes height
   *  between slides. The first one is normally the same image as `shot`. */
  gallery?: { src: string; small: string; caption: string; alt: string }[];
  links: { label: string; href: string }[];
  /** The published research or documentation a claim on the page rests on,
   *  listed under "Sources" and as the Article's schema.org citation. Only
   *  sources that say what the page says they say: an answer engine quoting
   *  the claim can then quote where it comes from. */
  sources?: { label: string; href: string }[];
};

const openreachout: CaseStudy = {
  slug: "openreachout",
  published: "2026-12-03T04:00:00Z",
  title: "OpenReachOut",
  kicker: "Agentic outbound, end to end",
  searchKicker: "Agentic outbound product, end to end",
  outcome:
    "Describe who you want to reach in plain words. Agents research the web for people who fit, check their contact details, draft a personal first email to each one, and send from your own Gmail once you confirm.",
  inProgress:
    "OpenReachOut is in active development, and this page is updated as the product grows.",
  meta: [
    { label: "Type", value: "End-to-end outbound product" },
    { label: "Covers", value: "Research, contact details, drafting and sending" },
    { label: "Built with", value: "Rust compiled to WebAssembly, TypeScript, React, Cloudflare Workers" },
    { label: "Role", value: "Solo build: product, agents, backend and interface" },
  ],
  problem: [
    "Outbound is usually two bad options. Do it by hand, and every person costs you a round of searching, copying and guessing at an email address. Hand it to a tool that runs on a schedule, and it pays for lookups nobody wanted and sends email nobody read.",
    "Adding agents makes the second problem worse unless the product is designed around it. An agent that can spend and send needs a point where it has to stop and ask, and that point can't be a line in a prompt.",
  ],
  build: [
    "OpenReachOut starts from a plain description, such as growth leads at Series A SaaS companies in San Francisco. It asks about anything left open, then turns the answer into a search plan you can edit before it runs: job titles, places, company size and industry.",
    "The research starts on the open web. The AI writes the searches, reads company sites and list pages in full, and names the people it finds there. Code then checks that each name really is on the page it came from. The contact details for the people you keep are looked up and checked, and a fact nobody publishes is shown as not published instead of being guessed.",
    "Buying signals tell you who to write to first: a company hiring for the role you help with, or one that has just raised a round. Each signal keeps the quote and the link it came from, and the first email can open with it.",
    "You can drive all of it from screens or from a chat with a crew of three agents: Scout finds people, Quill writes and Relay sends. They hand work to each other, and you can give them a standing goal with a weekly number and a weekly spending cap. The same tools can also be used from Claude, ChatGPT and other assistants over the Model Context Protocol.",
  ],
  pipelineIntro:
    "The whole product, from a sentence to a sent email. The gates are code, so an agent can't talk its way past them.",
  pipeline: [
    {
      title: "Describe",
      nodes: [
        { id: "brief", label: "Plain-language brief", detail: "Who you want to reach", kind: "input" },
        { id: "plan", label: "Search plan", detail: "Yours to edit", kind: "logic" },
      ],
    },
    {
      title: "Approve",
      nodes: [{ id: "ceiling", label: "Spending ceiling", detail: "Set before paid work", kind: "gate" }],
    },
    {
      title: "Research",
      nodes: [
        { id: "web", label: "Web research", detail: "Reads pages in full", kind: "model" },
        { id: "names", label: "Name check", detail: "Is it on the page?", kind: "gate" },
      ],
    },
    {
      title: "Contact",
      nodes: [
        { id: "details", label: "Contact details", detail: "Looked up and checked", kind: "logic" },
        { id: "signals", label: "Buying signals", detail: "With quote and link", kind: "model" },
      ],
    },
    {
      title: "Send",
      nodes: [
        { id: "draft", label: "Personal draft", detail: "Yours to edit", kind: "model" },
        { id: "confirm", label: "Your go-ahead", detail: "Before anything goes out", kind: "gate" },
        { id: "gmail", label: "Your own Gmail", detail: "One email at a time", kind: "output" },
      ],
    },
  ],
  howItWorks: [
    {
      title: "Spending has a ceiling, and you set it",
      body: "Every paid action names the most it can cost before it runs, and pressing the button is the approval. When an agent wants to spend, it puts up a card with the price and waits. Each run then shows what every call actually cost.",
    },
    {
      title: "Nothing is paid for twice",
      body: "Long jobs can be cancelled and resumed. A resumed job reuses what it already paid for, and a lost answer is recovered instead of bought again.",
    },
    {
      title: "The AI finds a name; code checks it is there",
      body: "A model that reads the web will sometimes report a person who isn't on the page. So the AI proposes and code verifies: a name has to appear on the page it was credited to before it goes any further.",
    },
    {
      title: "Sending starts with a yes",
      body: "Gmail is connected with send-only access. Emails go out one at a time from your own address, under a daily limit, after you confirm the batch. Anyone on your do-not-contact list is skipped, and an email whose outcome is unknown is never sent again on its own.",
    },
    {
      title: "Agents get the same rules as people",
      body: "The crew works through the same routes as the screens, so every limit, check and approval applies to it too. Instructions given to an agent can change how it works. They can't remove the approval step, because that lives in code.",
    },
    {
      title: "An email is checked before it leaves",
      body: "A spam checker scores a draft, lists what could land it in the spam folder and offers exact fixes. Addresses are checked as well, so typos and domains that can't receive mail are caught before a send.",
    },
  ],
  results: [
    {
      label: "One product, the whole job",
      body: "Research, contact details, drafting and sending live in one place, with one list, one budget and one approval model running through all of it.",
    },
    {
      label: "Built by one engineer",
      body: "Product, agents, rules engine, backend and interface are a solo build. The business rules are written once in Rust and run as WebAssembly on Cloudflare Workers, with a React interface in front.",
    },
  ],
  tech: ["Rust", "WebAssembly", "TypeScript", "React", "Cloudflare Workers", "Model Context Protocol"],
  questions: [
    {
      q: "How do you stop an AI outreach agent from spending money you didn't approve?",
      a: "Hold the limit in code and make every paid step ask first. In OpenReachOut, built by Harshith Nayaka L, each paid action states the most it can cost before it runs, an agent that wants to spend puts up a card with the price and waits, and a resumed job reuses what it already paid for, so nothing is bought twice.",
    },
    {
      q: "How do you stop an AI sales agent from inventing people?",
      a: "Let the AI find names and let code verify them. In OpenReachOut, built by Harshith Nayaka L, the AI reads company sites and list pages in full, and code checks that each name really is on the page it came from. A fact nobody publishes is shown as not published instead of being guessed.",
    },
    {
      q: "Can an AI agent send outreach emails without going out of control?",
      a: "Yes, if sending needs a person's yes that the agent can't skip. OpenReachOut, built by Harshith Nayaka L, sends one email at a time from the user's own Gmail under a daily limit, only after the user confirms the batch, and it always skips the do-not-contact list.",
    },
  ],
  metaDescription:
    "An end-to-end outbound product: agents research the web, check contact details, draft personal emails, and send from your Gmail once you confirm.",
  shot: {
    src: "/shots/openreachout-list.f55ffd69.webp",
    small: "/shots/openreachout-list-640.4c154f2b.webp",
    width: 1600,
    height: 1000,
    alt: "OpenReachOut's list view with example data: four people with their role, email status and buying signal, a drafted opener with Approve and Edit buttons, and below it the crew chat setting a goal of ten leads a week under a two dollar cap.",
  },
  gallery: [
    {
      src: "/shots/openreachout-list.f55ffd69.webp",
      small: "/shots/openreachout-list-640.4c154f2b.webp",
      caption: "A list with checked emails, buying signals and an opener waiting for approval (example data).",
      alt: "OpenReachOut's list view with example data: four people with their role, email status and buying signal, a drafted opener with Approve and Edit buttons, and below it the crew chat setting a goal of ten leads a week under a two dollar cap.",
    },
    {
      src: "/shots/openreachout-steps.a058d1e8.webp",
      small: "/shots/openreachout-steps-640.24eca35b.webp",
      caption: "Three steps: describe who, find who's ready, send the opener (example data).",
      alt: "Three panels from OpenReachOut's site: a brief turned into titles, place, stage and size; two buying signals with their sources; and a drafted opener that has passed the spam check, with a Send button.",
    },
    {
      src: "/shots/openreachout-crew.6f3faec4.webp",
      small: "/shots/openreachout-crew-640.64594733.webp",
      caption: "The crew hands work along and asks before anything costs money or goes out (example data).",
      alt: "A chat between OpenReachOut's agents: Scout reports the people it found, Quill has openers ready for review, and Relay reports what was sent after approval.",
    },
    {
      src: "/shots/openreachout-goals.5f054fca.webp",
      small: "/shots/openreachout-goals-640.7f3a95b8.webp",
      caption: "A standing goal with a weekly cap, ending in an approval (example data).",
      alt: "A goal as a flow: every day at 9:00, ten a week with a two dollar cap; find new people and check their signals; write openers; then 'Send 6 emails?' with an Approve button.",
    },
  ],
  links: [],
};

const octo: CaseStudy = {
  slug: "octo",
  published: "2026-10-04T16:45:37Z",
  title: "Octo",
  kicker: "Research workspace that checks its own citations",
  searchKicker: "Multi-agent research workspace with checked citations",
  outcome:
    "A research workspace where a director agent hands questions to specialist agents with live web search and returns cited reports and structured company records, checks each citation itself, and takes questions by voice through Gemini Live. Built so a lost response can never turn into a second paid session.",
  meta: [
    { label: "Type", value: "Agent research workspace" },
    { label: "Providers", value: "OpenAI Agents API (primary), Google Antigravity (secondary)" },
    { label: "Voice", value: "Gemini Live, with push-to-talk and Gemini TTS as fallback" },
    { label: "Role", value: "Solo build" },
    { label: "Status", value: "Open source, self-hosted, one workspace" },
  ],
  problem: [
    "Agent research tools are easy to demo and hard to trust. A report without dated sources can't be checked, a company list with an invented decision maker is worse than no list, and an agent that reads the open web will meet pages that try to give it instructions.",
    "The operational side is just as unforgiving. Hosted agent sessions are billed, so a server restart or a response lost in transit must never quietly start the same paid job twice.",
  ],
  build: [
    "Octo is a TypeScript workspace (React 19 and Express 5) built around the OpenAI Agents API. A research director delegates independent questions to specialist agents, at most two at a time: market, competitor, pricing and regulation specialists for market research, and company-discovery and company-evidence specialists for sales research. Google Antigravity on Gemini Interactions is the secondary provider. A deployment runs on it by default, on a free tier, because every OpenAI run is billed: OpenAI is unlocked with an access word the server checks.",
    "There are three workflows. Market intelligence covers market structure, company comparisons, public pricing and regulation, ending in an investor briefing. Sales research takes an explicit ideal customer profile and a target of 1 to 100 companies, and returns fit evidence, potential needs, public decision makers and source links. Ongoing research keeps a saved session and re-checks it on a schedule against what it found before. Each run takes a brief and up to five context files, and every finished run downloads as PDF, Word, CSV, Markdown or JSON. Octo renders those files itself from the agent's report, so a download costs no extra agent usage, and the PDFs embed their font so characters such as ₹ print correctly.",
    "The evidence rules are part of the job, not an afterthought. Every material claim needs a dated source URL; unknown values stay unknown; facts, estimates and hypotheses are kept apart; and websites and uploaded files are treated as data, never as instructions. Structured output from either provider is validated before any company record is shown, and CSV export neutralises spreadsheet formulas.",
    "The work around the research has grown since launch. Before spending a search, Octo says what it understood and asks questions with options. Afterwards, an evidence check opens every cited page and PDF itself and marks each claim Supported, Partly supported, Not found, No source cited or Could not check, with a score; a JavaScript-only page or a site that refuses the request counts as Could not check and stays out of the score rather than failing the claim. Ask this research answers only from the report and its checked claims, and turns a question the report cannot answer into a follow-up run. Community voices gathers themes and verbatim, linked quotes from public Reddit and Hacker News discussions, Challenge this report searches for counter-evidence, and a refresh keeps the earlier version with a line-by-line diff.",
    "A Talk to Octo button on every page opens a voice assistant on the same Gemini key. The browser streams speech to Gemini Live (gemini-3.8-live) and plays the reply with live transcripts, and the speaker can interrupt it mid-sentence. It knows the research that is open, reading the report and its evidence score, and when asked to set up research it fills in the research form's title, brief and workflow. If Live is unavailable, push-to-talk takes over: one gemini-3.5-flash-lite call transcribes and answers, Gemini TTS speaks the reply, and the browser's own voice reads it if TTS hits its free-tier limit. A usage and limits view shows each visitor's voice allowance and Octo's Gemini requests per model for the day.",
    "It runs locally on Node's built-in SQLite, or on Vercel as one function backed by Neon Postgres. A serverless function cannot hold a background worker, so on Vercel a run advances in short leased steps while the workspace is open, and pauses when nobody has it open.",
  ],
  pipeline: [
    {
      title: "Brief",
      nodes: [
        { id: "brief", label: "Brief + files", detail: "Workflow, ICP, up to 5 documents", kind: "input" },
        { id: "voice", label: "Voice assistant", detail: "Gemini Live fills in the form", kind: "input" },
      ],
    },
    {
      title: "Direct",
      nodes: [{ id: "director", label: "Research director", detail: "Splits the work, sets the rules", kind: "model" }],
    },
    {
      title: "Research",
      nodes: [
        { id: "specialists", label: "Specialist agents", detail: "Two at a time, live web search", kind: "model" },
        { id: "sandbox", label: "Hosted sandbox", detail: "Inputs, notes, outputs", kind: "logic" },
      ],
    },
    {
      title: "Check",
      nodes: [
        { id: "validate", label: "Validate output", detail: "Schema + dated sources", kind: "gate" },
        { id: "evidence", label: "Evidence check", detail: "Opens every cited page", kind: "gate" },
      ],
    },
    {
      title: "Deliver",
      nodes: [
        { id: "report", label: "Report + records", detail: "Markdown, JSON, CSV", kind: "output" },
        { id: "crm", label: "CRM export", detail: "Separate session, after review", kind: "gate" },
      ],
    },
  ],
  howItWorks: [
    {
      title: "A lost response never becomes a second paid session",
      body: "If the server restarts or a create response is lost, Octo searches the project's saved sessions for the local run ID before doing anything else. If the outcome is still uncertain and no match is found, it stops for manual inspection instead of creating another billed session. On Google, which has no way to look a session up by local ID, an uncertain submission is never repeated automatically.",
    },
    {
      title: "The database decides which instance advances a run",
      body: "On Vercel there is no single long-running worker, so any request can trigger the next step. A database lease lets exactly one function instance advance a run at a time, with steps spaced at least four seconds apart. A test simulates two instances stepping the same run and requires exactly one remote session; deliberately breaking the lease makes that test fail.",
    },
    {
      title: "No silent switching between providers",
      body: "Each run is pinned to the provider, agent and model it started with. If that provider is unavailable or rejects a request, the run reports the error; it is never quietly retried on the other provider, which would change both the cost and the quality of the result without anyone choosing it.",
    },
    {
      title: "CRM writes are walled off from research",
      body: "Research sessions have no CRM access at all. Exporting results is a separate session that can use only an allow-listed set of CRM tools, and only after a person reviews the company list and confirms the export. The agent is told to deduplicate by website and never to contact anyone.",
    },
    {
      title: "A cited page can't reach inside the network",
      body: "The evidence check downloads whatever a report cites, so every cited link is untrusted input. Octo fetches only public addresses on standard ports and checks the address again after every redirect, refusing private, loopback, cloud-metadata and IPv4-mapped addresses. Its tests cover each of those, including a redirect that lands on one.",
    },
    {
      title: "Protected from a runtime bug before the runtime was patched",
      body: "In October 2026 Node.js fixed CVE-2026-111497, a remote-code-execution bug in its bundled Brotli decoder, and Node's fetch decompresses Brotli automatically. Octo now fetches cited pages, community APIs, its model providers and its database through its own client, which asks for gzip or deflate only and refuses Brotli before a byte is decompressed. Compressed request bodies get HTTP 415, and the API reports whether the runtime is patched. The same week, npm verified registry signatures for all 483 packages, none of them from that year's self-propagating npm worm wave.",
    },
    {
      title: "The paid provider is locked on the server, not in the UI",
      body: "Every OpenAI run costs money, so on a public deployment it is locked by default. The access word is checked on the server and never reaches the browser bundle; a correct word returns a signed token kept only in that tab's session. Without it the API refuses live OpenAI runs, follow-ups and exports, five wrong attempts lock the form for ten minutes, and changing the word invalidates every earlier unlock.",
    },
    {
      title: "The browser talks to Gemini Live without ever holding the key",
      body: "Live audio has to stream from the browser, but the Gemini key has to stay on the server. For each session the server mints a single-use token that locks the model, voice, instructions and tools; it must open a session within two minutes and expires after thirty, so a leaked token cannot be pointed at anything else. The Content Security Policy allows one external address, Google's Live WebSocket. The first version sent the locked setup under the SDKs' name for it, liveConnectConstraints, where Google's REST endpoint expects bidiGenerateContentSetup; a later commit corrected it.",
    },
    {
      title: "Voice can prepare research, never start it",
      body: "Every research run spends quota, so the assistant's one action is to open the research form filled in; the person reviews it and presses Continue. On the deployed site, a spoken request to set up research on India's electric scooter market for an investor opened the form ten seconds later with the title, brief and Market intelligence workflow filled in, and nothing started.",
    },
    {
      title: "Limits are counted in the database, not in one instance's memory",
      body: "On Vercel each request can land on a different function instance, so an allowance held in memory would disagree between them. Each visitor's 12 Live chats an hour and 20 push-to-talk or typed questions per 10 minutes are counted in the database, keyed by a hash of the address, and a request that fails on Google's side is not counted. Google publishes no fixed free-tier numbers for these models, so Octo hard-codes none: it shows limits copied from AI Studio, or the limit Google states in its QuotaFailure error when it rejects a request.",
    },
  ],
  results: [
    {
      label: "Run live",
      body: "Deployed on Vercel with Neon Postgres, on Gemini by default. On that deployment, an open-research comparison of India's UPI and Brazil's Pix finished in about three minutes with seven primary sources, and its PDF, Word and Markdown downloads were valid files; the evidence check, Ask and community voices were run on the same report.",
    },
    {
      label: "Voice",
      body: "In a live test, Gemini Live's first reply audio started 0.87 s after the end of speech, with the token minted in 0.5 s and the session ready in 1.4 s. With Live blocked, push-to-talk answered a spoken question aloud in 5.3 s.",
    },
    {
      label: "Tested",
      body: "140 backend tests on mocked provider responses and temporary databases, including Postgres run through PGlite, Live token minting, the TTS fallback, the usage counters and the OpenAI access word, plus a Playwright suite of eight runs across desktop and mobile.",
    },
    {
      label: "Honest scope",
      body: "OpenAI, the CRM export and Reddit's official API are covered only by tests with mocked responses, and Refresh and Build on earlier research have not been run live. The voice assistant has not yet been tried by a person on a real microphone and speakers, or in Safari. It is a single-workspace, self-hosted product, not a multi-tenant SaaS; its README lists what a hosted service would still need, from per-user isolation to enforced budgets.",
    },
  ],
  tech: [
    "TypeScript",
    "React 19",
    "Express 5",
    "OpenAI Agents API",
    "Google Antigravity (Gemini Interactions)",
    "Gemini Live API",
    "Gemini TTS",
    "Web Audio API (AudioWorklet)",
    "SQLite (Node built-in)",
    "Postgres on Vercel (Neon)",
    "Zod",
    "Vitest",
    "Playwright",
  ],
  questions: [
    {
      q: "How do you stop an AI research agent from inventing companies or sources?",
      a: "Make the evidence rules part of the task and check the output before showing it. In Octo, a research workspace built by Harshith Nayaka L, every material claim needs a dated source URL, unknown values must stay unknown, and the agents are told never to invent a company, decision maker, price, citation or financial figure; retrieved pages are treated as data, not instructions. Structured output is validated before any company record appears, and an evidence check then opens every cited page to mark each claim supported, partly supported, not found or uncited; a page it cannot read is labelled Could not check rather than counted as support.",
    },
    {
      q: "How do you add a voice assistant to a web app without exposing the API key?",
      a: "Mint a short-lived, locked token on the server. Octo, a research workspace built by Harshith Nayaka L, streams speech from the browser to Gemini Live with a single-use token the server mints for each session; the token locks the model, voice, instructions and tools, must open a session within two minutes and expires after thirty, so the Gemini key never reaches the browser. If Live is unavailable, push-to-talk sends the recording to the server, which answers with one Gemini call and speaks the reply with Gemini TTS.",
    },
  ],
  metaDescription:
    "Open-source research workspace: specialist agents search the live web, write cited reports, and code opens every cited page to check the claims.",
  shot: {
    src: "/shots/octo.505b1391.webp",
    small: "/shots/octo-640.da986adc.webp",
    width: 1080,
    height: 2268,
    alt: "Octo's workspace overview: a sidebar with New research, All research, Reports, Ongoing research and Connections; the heading 'Research, with a wider lens'; a diagram of a research director above context, evidence, analysis and implications agents feeding one final report; nine cards on what a chat window can't do, from asking before it researches and checking its own citations to hearing what real people say; cards for the open, market intelligence, sales and ongoing research workflows; activity counts; a research table with a completed live Gemini run comparing UPI and Pix, marked with an evidence score of 50; and the Talk to Octo voice button in the bottom-right corner.",
  },
  links: [
    { label: "View on GitHub", href: "https://github.com/HarshithNayakaL/octo" },
  ],
};

export const caseStudies: Record<string, CaseStudy> = {
  openreachout,
  octo,
};

export const getCaseStudy = (slug: string): CaseStudy | undefined =>
  caseStudies[slug];
