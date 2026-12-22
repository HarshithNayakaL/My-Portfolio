/**
 * Guides: the engineering patterns the case studies share, written up by
 * question rather than by project. They exist because answer engines were
 * citing nothing from this site for "learn" and "troubleshoot" searches
 * (what makes an agent production-ready, why a RAG pipeline makes things up),
 * where a project write-up is the wrong shape to quote.
 *
 * Every factual sentence here is taken from a case study, and each section
 * names the studies it draws on in `from`, which the page renders as links.
 * Model names are each project's configured default, read from its public
 * code (Maestro's config.yaml, Octo's server/config.ts and so on), so an
 * example names the model that actually runs, not a famous older one.
 * Nothing is added that no case study shows: no technique the projects don't
 * use, no metric they don't report, no rates. A guide states its own limits
 * the way the case studies do.
 *
 * This file is the single source for the guide pages, their markdown twins,
 * their Article and FAQPage schema and their section of llms-full.txt.
 */
export type Guide = {
  slug: string;
  title: string;
  /** The <title>, where `title` plus the name would run past ~60 characters. */
  searchTitle?: string;
  /** Second line of the <h1>, as on a case study. */
  kicker: string;
  /** Search-result description, 120-160 characters. */
  metaDescription: string;
  /** The opening answer: it has to stand on its own when quoted. */
  summary: string;
  published: string;
  sections: {
    h: string;
    p: string[];
    from: string[];
    /** A comparison the prose already makes, set out as a real table. Every
     *  cell restates a fact from the sections it summarises; a project with
     *  any cell the guide does not support stays out of the table. */
    table?: { caption: string; head: string[]; rows: string[][] };
  }[];
  /** Shown on the page and fed to its FAQPage schema. Each answer names the
   *  project and the author, so a quoted passage stands on its own. */
  questions: { q: string; a: string }[];
};

export const guides: Guide[] = [
  {
    slug: "production-ready-llm-agents",
    title: "What makes an LLM agent production-ready",
    kicker: "Seven patterns from the systems I've built",
    metaDescription:
      "Seven patterns that make an LLM agent hold up in production: independent checks, human approval, safe retries, validated output and visible failures.",
    summary:
      "An LLM agent is production-ready when it is designed for the run that goes wrong, not the demo that goes right. In practice that means seven things: the work is checked by something other than the model that did it, risky actions wait for a person, a retry can never repeat a paid action, output is validated before anything acts on it, failures are shown rather than hidden, every decision can be traced afterwards, and each agent sees only its own data. Each pattern below comes from a system I've built, with the case study it comes from.",
    published: "2026-10-29T08:02:52Z",
    sections: [
      {
        h: "The work is checked by something other than the model that did it",
        p: [
          "A model asked to grade its own output is a weak check. In Maestro, a multi-model orchestration engine, the verifier is always from a different model family than the worker: qwen3.6-27b does the work and gpt-oss-120b checks it, because LLM judges tend to favour their own kind: research on LLM-as-a-judge has found that evaluators recognise their own generations and rate them higher. A failed check triggers exactly one bounded retry, never an open-ended loop.",
          "Sometimes the right checker isn't a model at all. In BrandForge, Gemini 3.8 Flash scores each image gpt-image-2.5 generates against the product's invariants, but deterministic code decides what happens next: a failed invariant forces a repair however good the aesthetic score, and an invariant the model didn't report on counts as a failure, so silence can never pass.",
        ],
        from: ["maestro", "brandforge"],
      },
      {
        h: "Risky actions wait for a person",
        p: [
          "Personal MCP OS gives an MCP client real access to a machine: files, shell, Git, a browser and an Android phone. Every capability declares a risk level, and anything that needs approval returns a request ID instead of a result. A person approves it through a separate admin command with its own credential; there is no tool the model can call to approve itself. The grant is bound to the exact arguments, expires in five minutes and can be used once.",
          "The default matters as much as the gate. A capability with no policy entry requires approval rather than running, and every browser click or submit is treated as sensitive, because a generic executor cannot tell what a button on a website will do. In Octo, research sessions have no CRM access at all: exporting is a separate session limited to allow-listed tools, and only after a person reviews the list.",
        ],
        from: ["personal-os-mcp", "octo"],
      },
      {
        h: "A retry can never repeat a paid action",
        p: [
          "Hosted agent sessions are billed, so a lost response is a real risk: retry blindly and you pay for the same job twice. When Octo restarts or loses a create response, it first searches its saved sessions for the run's local ID, and if the outcome is still uncertain it stops for manual inspection instead of starting another billed session. On Vercel, where any request can advance a run, a database lease lets exactly one instance step it at a time, and a test that breaks the lease fails.",
          "The same honesty applies to timeouts. Personal MCP OS documents that a timed-out command may already have had its effect, so the caller checks state before retrying a change. A deadline is not a rollback.",
        ],
        from: ["octo", "personal-os-mcp"],
      },
      {
        h: "Output is validated before anything acts on it",
        p: [
          "Asking a model for structured output is a hope, not a guarantee. The Creative-Ops Pipeline validates every output against its schema before acting on it, so a malformed response is caught at the boundary rather than three steps later. Quality gates follow: deterministic rule checks for what rules can catch, and an LLM critique only for judgment calls such as whether copy is on-brand. When a step fails, the run is logged with enough context to resume it, so one bad response doesn't cost the whole job.",
          "Octo does the same with agent output: structured results from either provider are validated before any company record is shown, and CSV exports neutralise spreadsheet formulas.",
        ],
        from: ["creative-ops-pipeline", "octo"],
      },
      {
        h: "Failures are shown, not hidden",
        p: [
          "A fallback that hides what happened is its own failure. Cannon wraps Groq, whose models in its picker include gpt-oss-120b and Kimi K2, with Gemini 3.6 Flash behind it as a typed provider, and it separates a call that never connects from one that fails mid-stream: once content is flowing, the error is surfaced rather than silently restarted, because re-running a half-executed tool chain is worse than a visible error. Octo pins each run to the provider and model it started with, gpt-6-astra on OpenAI or Gemini 3.8 Flash on Google, and reports an error instead of quietly switching, which would change both the cost and the quality without anyone choosing it.",
          "Degrading is fine when it's deliberate. Nova routes each turn to gpt-oss-20b, qwen3.6-27b or gpt-oss-120b, and its routing arbiter gets a four-second budget; if it times out or returns something unusable, a deterministic scorer's decision stands, so routing never blocks an answer. And when BrandForge runs out of repairs, the image ships marked as blocked with the reason, not dropped, because a pipeline that hides its failures reports a success rate it didn't earn.",
        ],
        from: ["cannon", "octo", "nova-ai", "brandforge"],
      },
      {
        h: "Every decision can be traced afterwards",
        p: [
          "Maestro writes a structured decision log for every run: the plan, why each model was routed where, each step's output, the verifier's verdict, and the token and latency cost, so you can replay exactly how an answer was built. BrandForge keeps every earlier attempt at a repaired image with the exact prompt and each QA verdict, plus a full event log, so a bad output can be diagnosed after the fact.",
          "Cannon puts the same idea on screen: its Prompt Inspector shows the live system prompt, the tools in scope, which provider actually answered, whether a fallback fired, and the retrieved chunks with their similarity scores.",
        ],
        from: ["maestro", "brandforge", "cannon"],
      },
      {
        h: "Each agent sees only its own data",
        p: [
          "In Cannon, a fitness agent and a work agent share infrastructure but never context. Isolation is enforced in the query, not by convention: retrieval takes the agent's id as an argument and the Postgres function filters on it internally, so there is no post-filter a caller could forget, and the memory store applies the same boundary. Both paths are tested with mirror-image queries.",
        ],
        from: ["cannon"],
      },
      {
        h: "What these patterns don't do",
        p: [
          "None of this makes a model right. It makes a wrong answer bounded, visible and traceable, which is what lets a business lean on the system. Each case study also states its own limits, including what has and hasn't been tested on the live deployment.",
        ],
        from: [],
      },
    ],
    questions: [
      {
        q: "What makes an LLM agent production-ready?",
        a: "Designing for the run that goes wrong: independent checks of the model's work, human approval for risky actions, retries that can't repeat a paid action, validated output, visible failures, traceable decisions and isolated data. Harshith Nayaka L's Maestro, Personal MCP OS, Octo and Cannon show these patterns between them, with public code.",
      },
      {
        q: "How do you stop an AI agent from taking a dangerous action?",
        a: "Make risky actions wait for a person, and make sure the model can't approve itself. In Personal MCP OS, built by Harshith Nayaka L, a capability that needs approval returns a request ID; a person approves it through a separate admin command, and the grant is bound to the exact arguments, expires in five minutes and works once.",
      },
      {
        q: "Should an LLM check its own output?",
        a: "Not on its own. In Maestro, built by Harshith Nayaka L, the verifier is always from a different model family than the worker (gpt-oss-120b checking qwen3.6-27b), because LLM judges tend to favour their own family's output; in BrandForge, the model scores and deterministic code decides, and a check the model skipped counts as a failure.",
      },
      {
        q: "What should an agent do when its model provider fails?",
        a: "Fall back deliberately, and say so. Cannon, built by Harshith Nayaka L, falls back from Groq to Gemini 3.6 Flash through a typed provider but surfaces a failure once a response is streaming rather than re-running half a tool chain; Octo reports a provider error instead of silently switching providers mid-run.",
      },
    ],
  },
  {
    slug: "grounded-llm-answers",
    title: "How to stop ungrounded answers in LLM and RAG pipelines",
    searchTitle: "Stopping ungrounded LLM and RAG answers",
    kicker: "Grounding patterns from the projects",
    metaDescription:
      "How to keep LLM and RAG answers grounded: read the source, keep every claim's evidence, scope retrieval, and let code decide while the model observes.",
    summary:
      "The ungrounded answers I've had to design against came from trusting the model with jobs that evidence should do: remembering a subject instead of reading it, scoring instead of observing, and passing its own work. The fixes are structural. Read the source rather than the model's memory, keep every claim tied to the evidence it came from, scope retrieval to the data an agent may see, let the model observe while code decides, treat retrieved text as data rather than instructions, fix the shape of the output, and say so when grounding fails. Each pattern below is taken from a project I've built.",
    published: "2026-10-29T08:02:52Z",
    sections: [
      {
        h: "Read the source instead of the model's memory",
        p: [
          "A model asked about a company recalls a stereotype of its category rather than the company itself. BrandForge doesn't ask: a bounded crawl reads the brand's own site, and every conclusion Gemini 3.8 Flash draws from it is tagged observed, meaning backed by a specific piece of evidence on a specific page, or inferred, meaning the model generalised. The interface shows that distinction instead of flattening it, so a reviewer can see which claims are grounded.",
          "OpenReachOut applies it to people. Its LinkedIn lookup gathers the person's recent posts, their company and its news before anything is written, and each opener it drafts must name the post, news item or page it draws on. With no posts or news to go on, it personalises from role and company alone rather than pretend to have read anything.",
        ],
        from: ["brandforge", "openreachout"],
      },
      {
        h: "Every claim keeps its evidence",
        p: [
          "In Octo's research agents, the evidence rules are part of the job: every material claim needs a dated source URL, unknown values stay unknown, and facts, estimates and hypotheses are kept apart. A company list with an invented decision maker is worse than no list.",
          "SPECTRA goes further and records where a fact was lost. Each claim references the evidence it came from and carries a survival record across source, crawler, extraction, semantic graph, model understanding and retrieval, including the first stage that failed and why. The useful output is not a score but a sentence like: this fact is in your HTML and does not survive extraction.",
        ],
        from: ["octo", "spectra"],
      },
      {
        h: "Retrieval only sees what it's allowed to see",
        p: [
          "In Cannon, each agent has its own retrieval scope, enforced in the database rather than by convention: retrieval takes the agent's id as an argument and the Postgres function filters on it internally, so a fitness agent can't pull work documents into an answer even by accident. RAG scoping and chunking are covered by unit tests.",
          "Cannon's Prompt Inspector also shows the retrieved chunks with their similarity scores next to the answer, so you can see exactly what an answer was built from instead of guessing.",
        ],
        from: ["cannon"],
      },
      {
        h: "The model observes; code decides",
        p: [
          "In SPECTRA the model, Gemini 3.1 Flash Lite by default, never produces a score. It classifies the site and emits typed observations against a response schema, those are validated before anything downstream sees them, and a separate engine computes every number from a registry of typed checks. An observation the registry doesn't know about cannot move the number, which is the difference between a score you can argue with and one you can only accept. Classification runs first, so checks that don't apply to a site come back as not applicable instead of counting against it.",
          "BrandForge uses the same split for images: the QA model returns numbers, deterministic code reads them against the product's invariants, and an invariant the model didn't mention counts as a failure.",
        ],
        from: ["spectra", "brandforge"],
      },
      {
        h: "Retrieved text is data, never instructions",
        p: [
          "An agent that reads the open web will meet pages that try to give it instructions. Octo treats websites and uploaded files as data, never as instructions. In SPECTRA, raw HTML never reaches the model at all: a crawler validates every destination and redirect and emits structured evidence, and only that goes on to the model.",
        ],
        from: ["octo", "spectra"],
      },
      {
        h: "The output has a fixed shape, and it's checked",
        p: [
          "OpenReachOut doesn't ask a model whether a lead is a good fit. It asks Gemini Decision 1 three typed questions, a match probability, a fit score from 0 to 3 and a confidence, and gets numbers back rather than prose; a missing, malformed or out-of-range answer cannot approve a paid step. The Creative-Ops Pipeline treats the requested schema as a hope rather than a guarantee and validates every output before acting on it.",
        ],
        from: ["openreachout", "creative-ops-pipeline"],
      },
      {
        h: "When grounding fails, say so",
        p: [
          "If SPECTRA's model or grounding step fails, the audit keeps the pages, metadata, structured data and every deterministic metric and marks the semantic evaluation unavailable, rather than returning a blank page or a guess. In Octo, a value that couldn't be found stays unknown instead of being filled in.",
        ],
        from: ["spectra", "octo"],
      },
      {
        h: "What this guide doesn't cover",
        p: [
          "These are the grounding patterns my published projects show. Retrieval tuning such as reranking or evaluating chunk sizes against a test set isn't covered, because none of these case studies measures it.",
        ],
        from: [],
      },
    ],
    questions: [
      {
        q: "Why does an LLM pipeline give ungrounded answers?",
        a: "Usually because the model is trusted with a job evidence should do: recalling a subject instead of reading it, scoring instead of observing, or passing its own work. Harshith Nayaka L's projects BrandForge, Octo and SPECTRA design against each: read the source, keep every claim's evidence, and let code decide.",
      },
      {
        q: "How do you make an AI agent cite its sources?",
        a: "Make the source a requirement, not a request. In Octo, built by Harshith Nayaka L, every material claim needs a dated source URL, unknown values stay unknown, and structured output is validated before any record is shown.",
      },
      {
        q: "Should an LLM produce the score in an evaluation?",
        a: "No. In SPECTRA, built by Harshith Nayaka L, the model only emits typed observations against a schema; a separate engine computes every score from registered checks, so a model's opinion can't move the number.",
      },
      {
        q: "How can you see what a RAG answer was built from?",
        a: "Show the retrieved chunks next to the answer. Cannon, built by Harshith Nayaka L, has a Prompt Inspector that shows the live system prompt, the tools in scope, which provider answered and the retrieved chunks with their similarity scores.",
      },
    ],
  },
  {
    slug: "llm-apps-without-api-keys",
    title: "Building LLM apps that run, test and demo with no API keys",
    searchTitle: "LLM apps that run with no API keys",
    kicker: "Keyless and local AI, from the projects",
    metaDescription:
      "How to build LLM apps that boot, pass their tests and demo with no API keys, keep keys off the client, and keep actions on the user's own machine.",
    summary:
      "Give every external dependency a working stand-in, and say when the stand-in is in use. Cannon boots, builds and passes its full test suite with no provider key and no database; OpenReachOut tests every paid provider against local HTTP fixtures and ships a labelled demo that makes no provider calls. Below: what each project does without keys, how to keep demo output from passing for real output, and where the keys and the actions should live when they are real.",
    published: "2026-10-29T08:02:52Z",
    sections: [
      {
        h: "What each project does with no API key",
        p: [
          "Every one of these projects calls hosted models in production, and every one can still be run, tested or reviewed in some form with no API key.",
        ],
        from: ["cannon", "maestro", "openreachout", "brandforge", "spectra"],
        table: {
          caption: "Where each project's model runs, and what works with no API key",
          head: ["Project", "Model", "Runs on", "With no API key"],
          rows: [
            ["Cannon", "Groq (gpt-oss-120b, Kimi K2), with Gemini 3.6 Flash as fallback", "Hosted APIs", "Boots, builds and passes its full test suite on a scripted model"],
            ["Maestro", "qwen3.6-27b does the work, gpt-oss-120b checks it", "Hosted APIs", "A mock provider runs the full flow, dashboard and tests offline"],
            ["OpenReachOut", "Gemini Decision 1 scores; OpenAI, Gemini, Claude or a compatible model drafts", "Hosted APIs, called from a Cloudflare Worker or a local Rust server", "A labelled demo runs the whole workflow on fictional people with no provider calls"],
            ["BrandForge", "Gemini 3.8 Flash", "A hosted API; credentials stay in its API process", "Can be reviewed from local fixtures that say they are fixtures"],
            ["SPECTRA", "Gemini 3.1 Flash Lite by default", "A hosted API", "Its deterministic half still runs"],
          ],
        },
      },
      {
        h: "Build it to run with no keys at all",
        p: [
          "Cannon boots, builds, passes its full test suite and serves a working demo with no provider key and no database: a scripted model stands in for inference, a deterministic lexical embedder for embeddings and a process-local store for Postgres. That lets CI run true end-to-end tests with zero secrets against the production code path instead of a mocked shortcut, and real inference and storage become opt-in upgrades.",
          "Maestro ships a mock provider so the full flow, dashboard and tests run offline. SPECTRA's deterministic half still runs without a Gemini key.",
        ],
        from: ["cannon", "maestro", "spectra"],
      },
      {
        h: "Test the real HTTP path, not a mocked function",
        p: [
          "OpenReachOut's provider adapters are tested through their real HTTP client code against local fixture servers. The fixtures check what each provider would receive: Treg's authentication, strict filters, cost-ceiling header and idempotency key; the OpenAI, Gemini and Claude authentication headers and structured-output request shapes; and how refusals and incomplete output are rejected. At its 1 December 2026 acceptance, 20 of these Rust integration tests passed, including one that submits an uncertain request and checks no duplicate POST is sent.",
          "Say what that proves and what it doesn't. Fixtures establish that the request is shaped right and the response is handled right; they do not establish that a real account authenticates or that the data is good. OpenReachOut's own acceptance report says so, and says no paid cloud call was made.",
        ],
        from: ["openreachout"],
      },
      {
        h: "A demo must never pass for a real result",
        p: [
          "OpenReachOut's demo returns at most six fictional people at reserved .example domains, does not pretend they match whatever was asked for, and drafts from deterministic templates. Demo and live are never silently swapped: a missing key in live mode produces a setup message rather than fictional records, and a list keeps the mode it was made in for good.",
          "BrandForge can be reviewed from local fixtures with no keys and no network, and the fixtures say they are fixtures, so a demo can't be mistaken for what the pipeline produced.",
        ],
        from: ["openreachout", "brandforge"],
      },
      {
        h: "When you do call a hosted model, keep the keys off the client",
        p: [
          "In Nova, the provider key stays in a serverless function and the browser never holds a credential; chat threads live in local storage rather than on a server. BrandForge keeps both model credentials in its API process only, and Octo locks its paid provider on the server behind an access word that never reaches the browser bundle. OpenReachOut configures every provider key, and the base URL of a compatible endpoint, on the server only; Settings shows whether a key is configured, never the key.",
        ],
        from: ["nova-ai", "brandforge", "octo", "openreachout"],
      },
      {
        h: "Keep the actions local too",
        p: [
          "If the tool also acts, where the actions run matters as much as where the model runs. Personal MCP OS keeps execution on the machine: its core binds to loopback and requires a token on every endpoint, the phone reaches it through an adb reverse tunnel so there is no LAN listener and no cloud relay, and credentials are encrypted at rest with Windows DPAPI and Android Keystore. Nothing exports cookies, passwords or auth headers, so an MCP client can work the machine without any of it leaving or passing through a hosted service.",
        ],
        from: ["personal-os-mcp"],
      },
      {
        h: "Self-hosting the app and self-hosting the model are separate choices",
        p: [
          "Octo is a self-hosted, single-workspace app that runs locally on Node's built-in SQLite or on Vercel with Neon Postgres, yet it calls hosted models: gpt-6-astra through the OpenAI Agents API, and Gemini 3.8 Flash. OpenReachOut runs either as one Rust process on a local SQLite file or as a Cloudflare Worker on D1, from the same Rust rules, and calls hosted providers either way. Where the app runs and where the model runs are two decisions. Make the first on who needs to use it, and the second on whether the data can leave the machine.",
        ],
        from: ["octo", "openreachout"],
      },
    ],
    questions: [
      {
        q: "How do you test an LLM app without API keys?",
        a: "Give every external dependency a working stand-in. Cannon, built by Harshith Nayaka L, boots, builds and passes its full test suite with no provider key or database, using a scripted model, a deterministic embedder and a process-local store, so CI tests the real code path with zero secrets.",
      },
      {
        q: "How do you test paid API integrations without spending money?",
        a: "Run the real HTTP client against local fixture servers. OpenReachOut, built by Harshith Nayaka L, tests its Treg, OpenAI, Gemini and Claude adapters this way, checking authentication headers, cost-ceiling and idempotency headers, structured-output request shapes and the rejection of refusals and incomplete output, without a paid call.",
      },
      {
        q: "How do you stop demo data from being mistaken for real output?",
        a: "Label it and never swap it silently. In OpenReachOut, built by Harshith Nayaka L, the demo uses at most six fictional people at reserved .example domains and makes no provider calls, a missing key in live mode shows a setup message rather than fictional records, and every list keeps the mode it was made in.",
      },
    ],
  },
];

export const getGuide = (slug: string) => guides.find((g) => g.slug === slug);

/** Guides that cite a case study, for the "guides that draw on this" row. */
export const guidesCiting = (studySlug: string) =>
  guides.filter((g) => g.sections.some((s) => s.from.includes(studySlug)));
