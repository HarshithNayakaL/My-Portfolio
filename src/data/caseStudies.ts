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
   *  model in it. Set explicitly rather than inferred from the diagram:
   *  Personal MCP OS has no model node (the model is the MCP client), and the
   *  default line is exactly right for it. */
  pipelineIntro?: string;
  howItWorks: HowItWorksItem[];
  results: { label: string; body: string }[];
  tech: string[];
  /** Search-result description, 120-160 characters. Written for the snippet
   *  rather than reusing `outcome`: that is prose for the page and its length
   *  swings from 99 to 213 characters, which search engines flag either way. */
  metaDescription: string;
  /** When the case study first appeared on this site: the author time of the
   *  commit that added it (git log -S on its slug; brand-audit-platform was
   *  first published as seo-command-center). Stored, not computed at build,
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

const craftconnect: CaseStudy = {
  slug: "craftconnect",
  published: "2026-06-06T01:30:29Z",
  title: "CraftConnect",
  kicker: "Gen AI Exchange Hackathon 2025",
  searchKicker: "Multi-modal artisan assistant",
  outcome:
    "Let an artisan stand up an online storefront by talking and showing a product, instead of typing forms in a language that isn't theirs.",
  meta: [
    { label: "Role", value: "Product lead, full frontend, co-built backend" },
    { label: "Context", value: "Gen AI Exchange Hackathon 2025" },
    { label: "Scale", value: "270,000+ developers nationally" },
    { label: "Status", value: "Built & deployed on Google Cloud" },
  ],
  problem: [
    "Most artisans don't lose sales because their craft isn't good enough. They lose them because getting a product online means typing English product descriptions, setting prices, writing tags, and fighting a form-heavy interface that assumes you already know e-commerce.",
    "That barrier is the whole problem. The skill is in the hands; the friction is in the keyboard.",
  ],
  build: [
    "CraftConnect removes the keyboard. An artisan photographs a product and describes it out loud in their own language. From that, the system produces a complete, structured listing: a title, a written description, suggested categories and tags, and a storefront page, ready to publish.",
    "It's multi-modal by necessity, not for show. The photo carries information the voice doesn't (material, colour, form), and the voice carries information the photo can't (story, intended use, price intent). The pipeline fuses both into one validated listing.",
    "I led the product, built the entire frontend, co-built the backend, and owned the decisions that actually mattered: which AI services to use where, and what the end-to-end user journey should feel like.",
  ],
  pipeline: [
    {
      title: "Capture",
      nodes: [
        { id: "voice", label: "Voice input", detail: "Artisan's own language", kind: "input" },
        { id: "photo", label: "Product photo", detail: "One or more images", kind: "input" },
      ],
    },
    {
      title: "Understand",
      nodes: [
        { id: "stt", label: "Speech-to-text", detail: "Transcribe + detect language", kind: "model" },
        { id: "vision", label: "Vision analysis", detail: "Gemini reads the product", kind: "model" },
      ],
    },
    {
      title: "Compose",
      nodes: [
        { id: "fuse", label: "Fuse signals", detail: "Voice intent + visual attributes", kind: "logic" },
        { id: "gen", label: "Listing generation", detail: "Gemini, schema-constrained", kind: "model" },
      ],
    },
    {
      title: "Verify",
      nodes: [
        { id: "validate", label: "Validate fields", detail: "Title, price, tags present & sane", kind: "gate" },
        { id: "translate", label: "Localize", detail: "Buyer-facing language", kind: "logic" },
      ],
    },
    {
      title: "Publish",
      nodes: [
        { id: "store", label: "Storefront page", detail: "Ready to go live", kind: "output" },
      ],
    },
  ],
  howItWorks: [
    {
      title: "Voice and vision are treated as two witnesses, not one",
      body: "The photo and the spoken description are analyzed separately, then reconciled. When they agree, confidence is high. When they conflict (the voice says 'silk' but the image reads cotton), the system surfaces it rather than silently guessing. That's a deliberate reliability choice, not an accident of the model.",
    },
    {
      title: "Generation is schema-constrained, not free-text",
      body: "The model isn't asked to 'write a listing'. It's asked to fill a defined structure: title, description, category, tags, price band. Constraining the output shape is what makes it usable by the rest of the app instead of being a paragraph someone still has to parse.",
    },
    {
      title: "Language is decoupled from logic",
      body: "The artisan speaks one language; the buyer may read another. Localization happens as its own step at the end, so the understanding pipeline never has to care what language it started in. One pipeline, many markets.",
    },
    {
      title: "AI service selection was a judgment call, not a default",
      body: "I chose where to spend model capability and where a cheaper, narrower service was enough. Speech-to-text, multimodal reasoning, and generation are different jobs with different cost and latency profiles, and they were wired accordingly.",
    },
  ],
  results: [
    {
      label: "What changed",
      body: "A task that previously required literacy in English, e-commerce, and form-filling collapses into 'show it and say it'. The artisan's expertise stays in the craft, not the keyboard.",
    },
    {
      label: "Recognition",
      body: "Built and deployed for the Gen AI Exchange Hackathon 2025, a national event with 270,000+ developers, and reached the semi-finals.",
    },
    {
      label: "Honest scope",
      body: "This was a hackathon build, not a production marketplace. The value it proves is the interaction model and the multi-modal pipeline behind it, both of which hold up.",
    },
  ],
  tech: [
    "Gemini (multimodal)",
    "Google Cloud Speech-to-Text",
    "Google Cloud",
    "React",
    "Node.js",
    "Structured / schema-constrained output",
  ],
  shot: {
    src: "/shots/craftconnect.7e7af1fa.webp",
    small: "/shots/craftconnect-640.46746c16.webp",
    width: 1440,
    height: 900,
    alt: "CraftConnect's assistant screen: the heading 'How can I help you today?' above a large microphone button, prompting the user to speak about their business, with a Type control beside it for switching to text and Marketplace, Resources and Community navigation across the top.",
  },
  questions: [
    {
      q: "How can AI help artisans sell their products online?",
      a: "By removing the keyboard. In CraftConnect, which Harshith Nayaka L led and which reached the semi-finals of the Gen AI Exchange Hackathon 2025, an artisan photographs a product and describes it aloud in their own language, and the system produces a complete structured listing — title, description, categories, tags and a storefront page — ready to publish. The expertise stays in the craft instead of in English product copy and e-commerce forms.",
    },
    {
      q: "How do you combine voice and image input in a multimodal AI app?",
      a: "Treat them as two witnesses rather than one input. In CraftConnect, built by Harshith Nayaka L’s team, the photo and the spoken description are analysed separately and then reconciled: when they agree, confidence is high, and when they conflict — the voice says silk, the image reads cotton — the system surfaces it instead of guessing. The listing is then generated against a fixed schema, and localisation runs as its own final step so the understanding pipeline never depends on the input language.",
    },
  ],
  metaDescription:
    "Voice-and-photo assistant on Google Gemini letting artisans run an online storefront by talking, not typing. Gen AI Exchange Hackathon 2025 semi-finalist.",
  links: [{ label: "View on GitHub", href: "https://github.com/HarshithNayakaL/craftconnect" }],
};

const creativeOps: CaseStudy = {
  slug: "creative-ops-pipeline",
  published: "2026-06-06T01:30:29Z",
  title: "Creative-Ops Pipeline",
  kicker: "~90-node n8n workflow",
  outcome:
    "A multi-model content pipeline that turns a one-line brief into validated, on-brand output, without a human babysitting every step.",
  meta: [
    { label: "Type", value: "Production AI pipeline" },
    { label: "Scale", value: "~90-node n8n workflow" },
    { label: "Focus", value: "Reliability & cost engineering" },
    { label: "Pattern", value: "Multi-model + QA gates" },
  ],
  problem: [
    "Producing on-brand content at volume is mostly invisible manual labour: drafting, reformatting, checking it didn't drift off-brand, fixing the one field that came back malformed, doing it again tomorrow. It scales linearly with headcount, which is to say it doesn't scale.",
    "The interesting problem isn't 'can an LLM write this'. It's 'can a system produce this reliably, at a sane cost, and fail safely when a model misbehaves'.",
  ],
  build: [
    "A pipeline that takes a structured brief and runs it through tiered models, schema-constrained generation, and explicit quality gates before anything is considered done. Cheap models do the bulk work; expensive models are spent only where judgment is actually needed.",
    "Every stage assumes the model can be wrong. Output is validated against a schema, checked by a QA gate, and when something fails the run is logged with enough context to recover, not silently dropped.",
    "This is a clean rebuild around public APIs that demonstrates the architecture and the engineering judgment behind it, with generic demo content in place of any real campaign data.",
  ],
  pipeline: [
    {
      title: "Intake",
      nodes: [
        { id: "brief", label: "Structured brief", detail: "What, for whom, constraints", kind: "input" },
      ],
    },
    {
      title: "Route",
      nodes: [
        { id: "cheap", label: "Draft (low-cost model)", detail: "Bulk generation", kind: "model" },
        { id: "premium", label: "Refine (high-capability model)", detail: "Only where it pays off", kind: "model" },
      ],
    },
    {
      title: "Structure",
      nodes: [
        { id: "schema", label: "Schema-constrained output", detail: "Generate then validate", kind: "logic" },
      ],
    },
    {
      title: "Gate",
      nodes: [
        { id: "rules", label: "Rule checks", detail: "Format, fields, limits", kind: "gate" },
        { id: "critique", label: "LLM critique gate", detail: "On-brand? On-spec?", kind: "gate" },
      ],
    },
    {
      title: "Resolve",
      nodes: [
        { id: "errlog", label: "Error log that still saves", detail: "Recover, don't drop", kind: "logic" },
        { id: "publish", label: "Approved output", detail: "Ready downstream", kind: "output" },
      ],
    },
  ],
  howItWorks: [
    {
      title: "Cost-tiered models, spent on purpose",
      body: "Not every token needs a frontier model. The bulk of generation runs on a cheaper model; the expensive one is reserved for the steps where its judgment changes the outcome. The result is the same quality bar at a fraction of the bill.",
    },
    {
      title: "Generate, then validate, then trust",
      body: "Structured output is requested against a schema, but the schema request is treated as a hope, not a guarantee. Every output is validated before the pipeline acts on it. Malformed responses are caught at the boundary, not three steps later.",
    },
    {
      title: "QA gates as code, not vibes",
      body: "Quality is checked explicitly: deterministic rule checks for the things rules can catch, and an LLM critique pass for the judgment calls ('is this actually on-brand'). Nothing passes on optimism.",
    },
    {
      title: "Failures save their work",
      body: "When a run breaks, it isn't thrown away. It's logged with enough context to resume or retry the failing step, so a single bad model response never costs the whole job.",
    },
  ],
  results: [
    {
      label: "What it demonstrates",
      body: "Judgment about where to spend compute, how to make LLM output trustworthy enough to build on, and how to fail without losing work.",
    },
    {
      label: "Honesty note",
      body: "This is a clean rebuild on public APIs with generic demo content. No client data, no proprietary logic. The skill is the point, not the source material.",
    },
  ],
  tech: [
    "n8n",
    "LLM orchestration",
    "Tiered model routing",
    "Schema-constrained output",
    "Validation layer",
    "QA gates",
    "Structured logging",
  ],
  questions: [
    {
      q: "How do you build a reliable AI content pipeline in n8n?",
      a: "Assume the model can be wrong at every step. Harshith Nayaka L’s Creative-Ops Pipeline is a ~90-node n8n workflow that routes a structured brief through tiered models, requests schema-constrained output and validates it anyway, and passes everything through QA gates — deterministic rules for what rules can catch and an LLM critique for whether it is actually on-brand. When a run fails it is logged with enough context to resume the failing step, so one bad model response never costs the whole job.",
    },
    {
      q: "How do you reduce LLM costs in a marketing content pipeline?",
      a: "Spend the expensive model only where its judgment changes the outcome. In the Creative-Ops Pipeline built by Harshith Nayaka L, the bulk of generation runs on a cheaper model and the expensive one is reserved for the steps that need judgment, keeping the same quality bar for far less. Nova, a related project, goes further by scoring each request before any model is chosen.",
    },
  ],
  metaDescription:
    "Multi-model content pipeline turning a one-line brief into validated, on-brand output through tiered routing, schema-constrained generation and QA gates.",
  links: [],
};

const brandforge: CaseStudy = {
  slug: "brandforge",
  published: "2026-09-10T00:51:52Z",
  searchKicker: "AI brand campaign pipeline",
  title: "BrandForge",
  kicker: "Self-verifying campaign engine",
  outcome:
    "Give it a brand's website and one product photo. It researches the brand from that site, pins what cannot change about the product, plans its own campaign, generates six images, grades its own work, repairs what it can and refuses what it cannot safely fix.",
  meta: [
    { label: "Type", value: "Multi-model generation pipeline" },
    { label: "Focus", value: "Brand fidelity & product identity" },
    { label: "Pattern", value: "Generate → verify → repair → block" },
    { label: "Status", value: "Open source, orchestration runs in-process or on n8n" },
  ],
  problem: [
    "Ask a generative model for a brand's campaign imagery and you get two failures that look like success. The brand gets imagined: a model asked about a company recalls a stereotype of its category rather than the company itself, and produces something plausible for a coffee brand instead of something true about this one. And the product drifts: image models produce a convincing member of a category, not your item, so the handle changes shape, the label moves, and the result is unusable for the one job it had.",
    "Both failures pass a casual glance. That is what makes them expensive — nobody catches them until a customer does.",
  ],
  build: [
    "The brand is observed, never recalled. A bounded Playwright crawl reads the brand's own site, and every conclusion the model draws is tagged observed — backed by a specific piece of evidence on a specific page — or inferred, meaning the model generalised. The distinction is surfaced in the interface rather than flattened, so a person reviewing the output can see which claims are grounded.",
    "The product is pinned before anything is generated. One pass analyses the supplied photo into a canonical identity plus a set of invariants — the attributes that must survive every shot. Generation then runs through the image edits endpoint with that photo as the anchor rather than text-to-image, because text-to-image has nothing to be faithful to.",
    "Then it grades itself, and the grading is not advisory. A multimodal QA pass compares each generated shot against the original attribute by attribute. The model scores; deterministic code decides. A failed invariant forces a repair no matter how good the aesthetic score, an invariant the model failed to report on counts as a failure rather than a pass, and running out of repair budget produces a BLOCK — shipped visibly as blocked, never quietly dropped or silently passed.",
    "The whole thing is brand-agnostic by construction: point it at a different brand with no code change and the crawl, the kit and the plan all regenerate.",
  ],
  pipeline: [
    {
      title: "Intake",
      nodes: [
        { id: "url", label: "Brand URL", detail: "SSRF-guarded", kind: "input" },
        { id: "photo", label: "Product photo", detail: "Magic-byte checked", kind: "input" },
      ],
    },
    {
      title: "Observe",
      nodes: [
        { id: "crawl", label: "Bounded crawl", detail: "Playwright, page ceiling", kind: "logic" },
        { id: "kit", label: "Brand kit", detail: "Observed vs inferred", kind: "model" },
      ],
    },
    {
      title: "Pin",
      nodes: [
        { id: "identity", label: "Product identity", detail: "Invariants extracted once", kind: "model" },
      ],
    },
    {
      title: "Plan",
      nodes: [
        { id: "shots", label: "Six shot contracts", detail: "The campaign, planned", kind: "logic" },
      ],
    },
    {
      title: "Generate",
      nodes: [
        { id: "gen", label: "Image edits", detail: "Your photo as anchor, 3 at a time", kind: "model" },
      ],
    },
    {
      title: "Verify",
      nodes: [
        { id: "qa", label: "Multimodal QA", detail: "Attribute by attribute", kind: "gate" },
        { id: "verdict", label: "Pass · Repair · Block", detail: "Code decides, not the model", kind: "output" },
      ],
    },
  ],
  howItWorks: [
    {
      title: "The model scores, the code decides",
      body: "QA returns numbers; it does not return a verdict. Deterministic code reads those numbers against the product invariants, and any failed invariant forces a repair however high the aesthetic score came back. An invariant the model simply did not mention is treated as a failure, not an absence of evidence — otherwise silence becomes a pass, which is the easiest way for a grader to be useless.",
    },
    {
      title: "A refusal is a result",
      body: "When repairs run out, the shot is marked BLOCKED and shipped as blocked: it keeps full layout weight in the gallery and carries the reason it failed and what QA saw. A pipeline that hides its failures is reporting a higher success rate than it earned, and the person reviewing it has no way to know.",
    },
    {
      title: "Nothing is discarded",
      body: "A repaired shot keeps every earlier attempt, the exact prompt that produced it, and each QA verdict on disk. The run also writes a full event log. That is what makes a bad output diagnosable after the fact instead of a mystery.",
    },
    {
      title: "Reviewable with no keys and no network",
      body: "Every screen can be exercised from local fixtures, and the fixtures refuse to impersonate real output: run ids are prefixed, the manifest carries a fixture flag, and the model fields say so in words. A demo that quietly looks like a real result is a lie waiting to be quoted.",
    },
    {
      title: "One implementation, two orchestrators",
      body: "The pipeline runs in-process by default and can hand orchestration to n8n by switching one environment variable. Both paths call the same stage functions — there is one implementation, not a code path and a workflow that drift apart. The exported workflow's node types are read from the installed n8n and re-checked by a script.",
    },
    {
      title: "Keys never reach the browser",
      body: "Both model credentials live only in the API process; the frontend has none and the dev server proxies to it. A preflight command reports which keys the API can actually see, so a missing key surfaces before a run starts spending.",
    },
  ],
  results: [
    {
      label: "What it proves",
      body: "That a generative pipeline can be held to a standard rather than admired for its best output — brand claims traced to evidence, product attributes verified rather than assumed, and failures surfaced instead of hidden.",
    },
    {
      label: "Verification",
      body: "One command runs eight groups with no keys and no external network: palette contrast at WCAG AA across 15 pairs, 52 unit tests over the deterministic parts, a production build, n8n workflow build and integrity (every node reachable, every money-spending HTTP node carrying an error path), 16 SSRF vectors rejected, API security and error paths, and a UI sweep across three viewports.",
    },
    {
      label: "Honest status",
      body: "The pipeline up to brand analysis has been exercised against real sites. Everything past it — brand kit, product identity, planning, generation, QA and repair — is implemented and schema-validated but needs live API keys to run end to end.",
    },
  ],
  tech: [
    "Node.js",
    "TypeScript",
    "React",
    "Vite",
    "Playwright",
    "Google Gemini (multimodal)",
    "OpenAI image edits",
    "n8n",
    "Zod",
  ],
  questions: [
    {
      q: "How do you keep AI-generated product images faithful to the real product?",
      a: "Pin the product before generating anything, then verify every shot against it. BrandForge, built by Harshith Nayaka L, analyses the supplied photo into a canonical identity and a set of invariants, generates through an image-edits endpoint anchored on that photo rather than text-to-image, and compares each shot to the original attribute by attribute. A failed invariant forces a repair however good the aesthetic score, an invariant the grader did not report on counts as a failure, and a shot that runs out of repairs ships visibly as blocked.",
    },
    {
      q: "How do you stop AI from inventing a brand’s identity?",
      a: "Make it read the brand instead of recalling it, because a model asked about a company tends to reproduce a stereotype of its category. BrandForge, built by Harshith Nayaka L, runs a bounded crawl of the brand’s own website and tags every conclusion as observed — backed by specific evidence on a specific page — or inferred, and shows that distinction to the person reviewing the output rather than flattening it.",
    },
  ],
  metaDescription:
    "Multi-model campaign pipeline: observes a brand from its own site, pins the product's invariants, then grades its own images and blocks what it cannot fix.",
  links: [
    {
      label: "View on GitHub",
      href: "https://github.com/HarshithNayakaL/BrandForge",
    },
  ],
};

const brandAuditPlatform: CaseStudy = {
  slug: "brand-audit-platform",
  published: "2026-09-10T00:51:52Z",
  title: "Multi-Brand Audit Platform",
  kicker: "Internal tooling, in production",
  searchKicker: "SEO audit tooling",
  outcome:
    "An internal audit platform a marketing team runs on: it crawls every brand site in the portfolio in a real browser, scores them against a model where every weight is tied to something Google actually published, and hands back paste-ready copy fixes.",
  meta: [
    { label: "Type", value: "Internal production platform" },
    { label: "Context", value: "Multi-brand portfolio, internal marketing team" },
    { label: "Focus", value: "Defensible scoring & evidence" },
    { label: "Status", value: "In production \u2014 proprietary, no code shown" },
  ],
  problem: [
    "Every SEO tool shows you a number. Almost none of them can tell you where the number came from. Google does not publish numeric ranking weights, and its own Lighthouse SEO score weights every audit equally and says itself that many factors it does not score may affect search ranking. So a single score is a judgement, and most tools present it as a measurement.",
    "That matters the moment someone acts on it. A team reading a confident 80 will spend real budget on the wrong page — and the tool that produced it has no way to defend the number in a room.",
  ],
  build: [
    "Every check declares its own evidence basis: an impact tier, a weight, and a source URL. Five tiers, from blocker (the page cannot be indexed, so it cannot rank at any quality) through confirmed, relevance and appearance down to hygiene. The goal is not false precision — it is that every weight traces to a public statement, and the ordering is defensible even where the exact number is a judgement call.",
    "Applying that honestly meant correcting the tool against Google's own documentation rather than against intuition. Meta description had been weighted like a ranking factor; Google says it is not one, so it was down-weighted to appearance. Heading order had been weighted like a ranking factor; Google says it does not matter if they are out of order, so it was reclassified as hygiene — still worth fixing for accessibility, no longer priced like a ranking lever.",
    "Checks are weighted, not counted. A missing title and one image without alt text are not the same event, and under the old equal-weight model both moved the category to 50. And a failed indexing blocker caps the whole score at 25, because a page carrying noindex could previously report 74 and sit mid-table while its real search value was zero.",
    "The AI layer is additive and boxed in. The whole audit runs end to end with no API keys at all; insights generate only when a key is present, and the free crawl layer never calls the model. Cached insights carry forward onto new runs and record which run they reasoned over, so a superseded read is labelled as based on an earlier crawl rather than presented as current.",
  ],
  pipeline: [
    {
      title: "Crawl",
      nodes: [
        { id: "browser", label: "Real browser render", detail: "Playwright, three viewports", kind: "input" },
      ],
    },
    {
      title: "Parse",
      nodes: [
        { id: "parse", label: "Rendered HTML", detail: "Images and inline SVG alike", kind: "logic" },
      ],
    },
    {
      title: "Check",
      nodes: [
        { id: "checks", label: "20 pure checks", detail: "Five categories, unit-tested", kind: "gate" },
      ],
    },
    {
      title: "Score",
      nodes: [
        { id: "weight", label: "Weighted by evidence", detail: "Blocker caps at 25", kind: "logic" },
      ],
    },
    {
      title: "Explain",
      nodes: [
        { id: "ai", label: "Analyst read", detail: "Optional, cached, never required", kind: "model" },
        { id: "export", label: "Handoff document", detail: "PDF · Word · HTML", kind: "output" },
      ],
    },
  ],
  howItWorks: [
    {
      title: "A check that cannot run must say so",
      body: "Unmeasured checks used to return a soft warn worth 60 points for something nobody tested, and the run-level rollup then averaged pages as equals — so nine inner pages resting on one trivially-passing check outvoted the one page actually assessed, nine to one. Unmeasured checks are now excluded outright and pages are weighted by how much evidence each contributed. On a representative shape that moved a category from 93 to 69, which is the number being honest rather than the number being worse.",
    },
    {
      title: "A false alarm costs more than a miss",
      body: "The robots check scanned every Disallow line without tracking which user-agent group it belonged to. Two sites blocking a single aggressive crawler — normal hygiene — were reported as blocking their entire site, and the AI layer faithfully amplified that into a catastrophic finding. Nothing was wrong with either site. A false alarm on the most severe finding a tool can report burns the credibility of every other finding on the page, so the parser now groups by user-agent and both real files are pinned as regression tests.",
    },
    {
      title: "The AI must never invent facts about the business",
      body: "Asked to replace broken placeholder counters on a homepage, the model proposed a set of plausible, well-written, entirely invented business metrics — years trading, projects completed, clients served. Pasted as-is that publishes a lie on a company's own site. The instruction not to invent metrics had been read as SEO metrics only; it now separately forbids inventing facts about the business and requires a bracketed placeholder, and the interface detects any remaining placeholder and warns before the copy can be pasted live.",
    },
    {
      title: "Which SVGs actually owe a name",
      body: "The obvious accessibility rule — every SVG needs a title — is wrong, and produced 83 findings on one homepage, burying the real ones. Following axe-core's actual criteria instead, a name is owed in two cases: the SVG claims an image role, or it is the entire content of a link or button. That second case caught 60 genuine defects on one site: commercial internal links whose only content was an unnamed icon, so a screen reader announced 'link' and nothing else and Google got zero anchor text for a money page.",
    },
    {
      title: "Reasoning tokens share the answer's budget",
      body: "The insight feature silently stopped working while reporting success. The model bills its reasoning against the same output ceiling the answer comes from; a real call spent 4,868 tokens thinking and 3,309 answering against a ceiling of 8,192, truncated the JSON mid-string, and the script exited zero — so the button said refreshed over week-old data. The ceiling was resized from measurement across every site, truncation is now detected before parsing rather than surfacing as a parser error, and a run that writes nothing exits non-zero.",
    },
    {
      title: "Checks tests cannot make",
      body: "Typecheck catches type errors and tests catch broken behaviour, but neither catches a broken promise — code claiming something exists elsewhere when it does not. A doc referenced in a comment but never written, an env var read in code but missing from the example file, an npm script named in documentation but absent from the manifest, a database table written but never read. All four had shipped undetected. A separate doctor command checks exactly that one thing and runs on every change.",
    },
  ],
  results: [
    {
      label: "What it proves",
      body: "That a score can be built to be defended rather than displayed. Every weight in the model traces to a public statement, every check names its evidence tier, and the tool corrects itself against primary documentation when the two disagree.",
    },
    {
      label: "Measured, not guessed",
      body: "Crawl profiling found the network-idle wait burning its full timeout on most pages because ad and analytics tags hold connections open — 35 to 58 percent of every page's time spent waiting for nothing. Blocking third-party tag hosts and running inner pages three at a time took one site from 110 seconds to 44, with scores byte-identical before and after. Concurrency is capped at 3 from measurement: sequential 39.5s, three at a time 28.6s, six at a time 46.9s.",
    },
    {
      label: "Verification",
      body: "171 tests over the pure checks, the scoring rollup, and recorded API fixtures for the awkward cases — a metric returned as a string, an SVG with no title — so the edge cases are exercised without a network call.",
    },
    {
      label: "Honest limits",
      body: "Field data cannot be measured from a lab run, and the tool says so rather than substituting a proxy. Lab vitals are captured with third-party trackers blocked, which makes them optimistic by construction: a page that looks slow here is slower in the wild, never faster. That caveat ships in the interface, on the cell, not in a footnote.",
    },
  ],
  tech: [
    "Next.js",
    "TypeScript",
    "Playwright",
    "SQLite",
    "Drizzle ORM",
    "Google Gemini (multimodal)",
    "Vitest",
    "PageSpeed Insights API",
  ],
  questions: [
    {
      q: "Is the Lighthouse SEO score a Google ranking signal?",
      a: "No. It is a checklist, not a model of ranking: Lighthouse weights every SEO audit equally, calls the category basic search engine optimisation advice, and says many factors it does not score may affect search ranking. That is why the multi-brand audit platform Harshith Nayaka L built for a marketing team weights each check by its evidence instead: five tiers from blocker to hygiene, each with a weight and a source URL tying it to a public Google statement, and a failed indexing blocker caps the whole score at 25.",
    },
    {
      q: "How do you stop AI from inventing facts in website copy suggestions?",
      a: "Forbid it explicitly, then check the output for it. In the audit platform Harshith Nayaka L built, the model once proposed plausible but invented business metrics — years trading, projects completed, clients served — to replace placeholder counters, which would have published a lie on the company’s own site. The instruction now separately forbids inventing facts about the business and requires a bracketed placeholder, and the interface detects any remaining placeholder and warns before the copy can go live.",
    },
  ],
  metaDescription:
    "Internal audit tooling for a multi-brand portfolio: real-browser crawling, a score where every weight traces to a public source, and paste-ready copy fixes.",
  links: [],
  sources: [
    { label: "Lighthouse: how the SEO score is calculated (every audit equally weighted)", href: "https://github.com/GoogleChrome/lighthouse/blob/main/docs/scoring.md" },
    { label: "Google Search Central: Google does not use the keywords meta tag in web ranking (2009), on the description meta tag", href: "https://developers.google.com/search/blog/2009/09/google-does-not-use-keywords-meta-tag" },
    { label: "Google SEO Starter Guide: headings out of order do not matter to Google Search", href: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide" },
  ],
};

const novaAi: CaseStudy = {
  slug: "nova-ai",
  published: "2026-06-06T06:00:39Z",
  title: "Nova",
  kicker: "Cost-tiered model routing",
  outcome:
    "A chat app that reads every turn, scores how hard it is, and sends it to the smallest model that can carry it — stamping the lane, the reasoning and the cost onto every answer.",
  meta: [
    { label: "Type", value: "Deployed web app" },
    { label: "Roster", value: "gpt-oss-20b · qwen3.6-27b · gpt-oss-120b" },
    { label: "Routing", value: "Signal scoring + arbiter model" },
    { label: "Role", value: "Solo build" },
  ],
  problem: [
    "Every chat app sends one model everything. \"Translate this line\" and \"find the race condition in this worker pool and prove it\" land on the same endpoint, so you either overpay on the easy turns or underserve the hard ones. There is no third option when the roster is one model long.",
    "The obvious fix — a router that starts cheap and climbs — is the trap. Score from zero upward and almost every turn clears the bar for the fast lane, because most prompts trip two or three keywords at most. You end up with a router that technically works and quietly answers everything badly.",
  ],
  build: [
    "Nova scores each turn on four axes — reasoning, code, breadth and context — with deterministic keyword and pattern evidence that runs instantly and always runs. That produces a prior: a lane and a complexity reading between 0 and 100.",
    "Then a small arbiter model reads the same turn alongside the prior and returns a lane, a complexity number and a one-line rationale as JSON. It is allowed to overrule the arithmetic, because a scorer cannot tell that \"explain CRDTs to someone who ships code, not papers\" is a drafting job rather than a research one.",
    "Three lanes: gpt-oss-20b for lookups and rewrites, qwen3.6-27b for drafting and long context, gpt-oss-120b for reasoning, math and code review. Every answer is stamped with the lane it took, the complexity reading, the arbiter's rationale and what it cost, and the lane switch overrides routing entirely when you already know what you want.",
  ],
  pipeline: [
    {
      title: "Read",
      nodes: [
        { id: "turn", label: "Turn + history", detail: "What the user just sent", kind: "input" },
      ],
    },
    {
      title: "Score",
      nodes: [
        { id: "signals", label: "Four axes", detail: "reasoning · code · breadth · context", kind: "logic" },
        { id: "prior", label: "Complexity prior", detail: "0-100, deterministic", kind: "logic" },
      ],
    },
    {
      title: "Arbitrate",
      nodes: [
        { id: "arb", label: "Arbiter", detail: "gpt-oss-20b, JSON, 4s budget", kind: "model" },
        { id: "rules", label: "Floor rules", detail: "Pushback never routes below L2", kind: "gate" },
      ],
    },
    {
      title: "Answer",
      nodes: [
        { id: "lane", label: "Lane model", detail: "20B, 27B or 120B", kind: "model" },
      ],
    },
    {
      title: "Show",
      nodes: [
        { id: "stamp", label: "Stamped answer", detail: "Lane, complexity, rationale, cost", kind: "output" },
      ],
    },
  ],
  howItWorks: [
    {
      title: "The middle lane is the default, not the cheap one",
      body: "A turn has to earn its way down to the fast lane by being demonstrably trivial, or up to the deep lane by being demonstrably hard. Climbing from zero would leave everything in the 20B model, which is the failure mode that makes routers feel worse than no router at all. Starting from the middle means the router only has to recognise the two extremes, which is the part it can actually do reliably.",
    },
    {
      title: "The arbiter is allowed to be slow, wrong or absent",
      body: "It gets a 4-second budget and a 120-token cap. If it times out, returns unparseable JSON, or names a lane that does not exist, the deterministic prior stands. If the routing endpoint itself fails, the browser falls back to its own copy of the scorer. Routing never blocks an answer — the worst case is a blunter decision, never a spinner.",
    },
    {
      title: "Keyword evidence has diminishing returns",
      body: "Each axis scores as 100 × (1 − decay^hits), so the first match already counts for most of the signal and the fifth adds almost nothing. A flat per-hit score reads real prompts as trivial, because people write two clauses, not a checklist of trigger words.",
    },
    {
      title: "Disagreement is a routing signal",
      body: "\"That's wrong\", \"go deeper\", \"not what I asked\" — a turn that pushes back on the previous answer never routes below the middle lane, whatever the keywords say. The last answer was already judged insufficient; sending the follow-up somewhere smaller is the one move guaranteed to be wrong.",
    },
    {
      title: "One coordinator changes the answer",
      body: "\"Summarise this\" is trivial. \"Summarise this and list the open questions\" is two asks wearing the same opener, so the presence of a coordinator disqualifies a turn from the trivial shortcut. Cheap tests like this catch the cases where a scorer would otherwise be confidently wrong.",
    },
    {
      title: "Routing costs about as much as a greeting",
      body: "The arbiter runs on the cheapest lane, capped at 120 tokens with temperature zero and JSON-mode enforced. Paying a 120B model to decide which model to use would defeat the entire exercise.",
    },
  ],
  results: [
    {
      label: "What changed",
      body: "Difficulty stopped being something the user has to declare. There is no model picker to get wrong, and no flat rate for turns that did not need it — but the decision is never hidden, because every answer shows the lane, the reading and the rationale that produced it.",
    },
    {
      label: "What it took to be safe",
      body: "Three levels of fallback for one decision that is not allowed to fail: arbiter to prior, endpoint to browser-side scorer, automatic routing to a manual lane switch. The provider key stays in the serverless function throughout; the browser never holds a credential, and threads live in localStorage rather than on a server.",
    },
    {
      label: "Honest scope",
      body: "A deployed personal app, not a production service. There is no evaluation set proving the routing beats always-using-the-large-model, and the lane assignments are judgement rather than measurement. The architecture is the claim here, not a benchmark.",
    },
  ],
  tech: [
    "gpt-oss-20b / 120b",
    "qwen3.6-27b",
    "Groq · Hugging Face routers",
    "Vercel serverless",
    "Streaming",
    "Vanilla JS, no framework",
  ],
  shot: {
    src: "/shots/nova-ai.bf8eb4ca.webp",
    small: "/shots/nova-ai-640.8695222c.webp",
    width: 1080,
    height: 962,
    alt: "Nova's opening screen: an AUTO / L1 / L2 / L3 lane switch above the heading \"One prompt in. The right model out.\", three coloured lane cards naming gpt-oss-20b, qwen3.6-27b and gpt-oss-120b with their per-million-token prices, and four example prompts each tagged with the lane they would route to.",
  },
  questions: [
    {
      q: "How do you route prompts to the cheapest LLM that can handle them?",
      a: "Score the prompt first, and start from the middle lane rather than the cheapest one. Nova, built by Harshith Nayaka L, scores each turn on reasoning, code, breadth and context with deterministic evidence, then a small arbiter model confirms or overrules that with a one-line rationale; a turn has to prove it is trivial to drop to the fast lane or hard to reach the deep one. Every answer shows its lane, complexity reading, rationale and cost.",
    },
    {
      q: "Why do LLM routers send prompts to the wrong model?",
      a: "Most start cheap and climb, and because most prompts trip only two or three keywords, almost every turn clears the bar for the fast lane — a router that technically works and quietly answers everything badly. Nova, built by Harshith Nayaka L, defaults to the middle lane, scores keyword evidence with diminishing returns, never routes pushback like “that’s wrong” below the middle, and treats a second request in one prompt as disqualifying it from the trivial shortcut.",
    },
  ],
  metaDescription:
    "Chat app that scores every turn for difficulty and routes it across three model tiers, showing the lane, the reasoning and the cost on each answer.",
  links: [
    { label: "Live app", href: "https://custom-gpt-silk.vercel.app/" },
    { label: "View on GitHub", href: "https://github.com/HarshithNayakaL/nova" },
  ],
};

const openreachout: CaseStudy = {
  slug: "openreachout",
  published: "2026-12-03T04:00:00Z",
  title: "OpenReachOut",
  kicker: "Agentic B2B outreach",
  searchKicker: "Agentic lead research and email drafting",
  outcome:
    "Describe who you want to reach, or paste one LinkedIn profile, and get real leads with their evidence, verified contact details and personal openers in the model you choose. Agents do the work; every paid step waits for a confirmation and a spending ceiling, and nothing is sent for you.",
  inProgress:
    "Still being built out. The app's acceptance report (1 December 2026) records the provider integrations tested against local HTTP fixtures and no paid provider call; it has not been updated since, so live data quality is not verified here. The security checks below were run against the deployed Worker.",
  meta: [
    { label: "Type", value: "Lead research to personal email drafts" },
    { label: "Runs on", value: "Cloudflare Workers free plan; a local Rust build on its own branch" },
    { label: "Providers", value: "Treg (people, email, phone, Crunchbase, LinkedIn), Gemini, optional Firecrawl, your choice of drafting model" },
    { label: "Role", value: "Solo build" },
    { label: "Status", value: "Live on Cloudflare, sign-in with Google or a password" },
  ],
  problem: [
    "Outbound research is two bad options. Do it by hand in a spreadsheet and a chatbot, and every lead costs twenty minutes of copying. Hand it to a sales-engagement suite, and it connects to your mailbox, sends on a schedule, and spends on lookups you never looked at.",
    "An agentic version has its own failure modes. People search and email finding are billed per call, so a retried request can charge twice. A model that scores fit sounds confident whether or not it is. And an agent that researches a company returns suggestions, not facts, which must never reach an email unread.",
  ],
  build: [
    "OpenReachOut takes a plain-language brief, such as founders of B2B SaaS startups in India with 10 to 50 people, and runs it through four steps. Find searches Treg's people data with strict filters under a ceiling you confirm. Score optionally sends each candidate to Gemini Decision 1, which answers three typed questions: match probability, fit from 0 to 3, and confidence. Enrich looks up business emails only for the shortlist you pick. Draft writes a personal introduction with OpenAI, Gemini, Claude or any OpenAI-compatible model, and you edit it, then copy it, export CSV, or open it in Gmail, Outlook or your mail app.",
    "Around that loop sit the lead tools. Phone lookup finds a number, checks the line is live and, when the lead has a LinkedIn link, checks the number belongs to that person. Company profiles pull one Crunchbase record per company: description, headquarters, headcount, founding year, funding and industries. LinkedIn lookup starts from a single profile link and gathers the person, their recent posts, their company and its news, an optional work email and the company homepage, then has Gemini write three openers (warm, direct and a question), each naming the post, news item or page it draws on. Every paid job shows live progress, cancel and resume, a call-by-call timeline and what each provider actually charged.",
    "Before drafting, an Antigravity agent can research up to five companies in the background, restricted to Google Search and URL Context, with no access to the app's keys, files or mailbox. Its notes and sources come back for review: you edit them and approve them, and unapproved notes never enter a drafting request.",
    "One Rust crate holds the business rules: the brief interpreter, validation, Treg request bodies, the qualification policy and scoring, AI request bodies and response parsing, compose links and CSV safety. It compiles to WebAssembly inside a TypeScript Cloudflare Worker that owns the routes, sign-in, the D1 database and the background job runner; the original single-process build, the same crate compiled natively into an Axum server on SQLite, stays on its own branch for running locally. The React frontend (Vite, Tailwind v4, shadcn components on Base UI) serves both.",
    "A spam checker reviews any email before it goes out. Gemini returns a 0 to 100 spam-risk score, ranked issues and up to eight find-and-replace edits, and three agents (deliverability, tone and clarity) apply them on the page.",
  ],
  pipelineIntro:
    "Each paid step is its own confirmed job, and the gates between them are code, not the model's say-so.",
  pipeline: [
    {
      title: "Brief",
      nodes: [
        { id: "brief", label: "Plain-language brief", detail: "Who, where, how many", kind: "input" },
        { id: "criteria", label: "Editable criteria", detail: "Rust interpreter, free", kind: "logic" },
      ],
    },
    {
      title: "Find",
      nodes: [
        { id: "ceiling", label: "Spending ceiling", detail: "Confirmed before any call", kind: "gate" },
        { id: "treg", label: "Treg people search", detail: "Strict filters, idempotency key", kind: "input" },
      ],
    },
    {
      title: "Score",
      nodes: [
        { id: "decision", label: "Gemini Decision 1", detail: "Probability, fit, confidence", kind: "model" },
        { id: "policy", label: "Threshold policy", detail: "Code decides who qualifies", kind: "gate" },
      ],
    },
    {
      title: "Enrich",
      nodes: [
        { id: "emails", label: "Email and phone lookup", detail: "Shortlist only, cached", kind: "input" },
        { id: "company", label: "Company profile", detail: "Crunchbase via Treg", kind: "input" },
        { id: "agent", label: "Research agent", detail: "Antigravity, in the background", kind: "model" },
        { id: "review", label: "Context review", detail: "Approved notes only", kind: "gate" },
      ],
    },
    {
      title: "Draft",
      nodes: [
        { id: "draft", label: "Drafting model", detail: "OpenAI, Gemini, Claude or compatible", kind: "model" },
        { id: "handoff", label: "Your email app", detail: "Compose link or CSV, never sent", kind: "output" },
      ],
    },
  ],
  howItWorks: [
    {
      title: "The model scores; code decides who qualifies",
      body: "Gemini Decision 1 answers three typed questions per candidate and writes no prose. The app, not the model, applies the thresholds: by default a match probability of at least 0.80, fit of at least 2.0 out of 3 and confidence of at least 0.70. A missing, malformed, out-of-range or low-confidence answer cannot approve paid enrichment, and editing a lead's identity or match evidence throws its saved qualification away. A fit score never upgrades an email's verification status.",
    },
    {
      title: "A resumed job never charges twice",
      body: "Every Treg call carries a ceiling header, X-Treg-Route-Max-Cost, and a stable Idempotency-Key. If work is cut off, the next status check marks the operation interrupted; Resume reuses the same keys, so nothing is bought twice. A pending or uncertain operation keeps its budget reserved and waits for review, and an uncertain model call is not retried automatically, because duplicate-billing protection is not assumed for those APIs.",
    },
    {
      title: "Paid work runs in slices that fit the free plan",
      body: "A Cloudflare Worker on the free plan gets 10 ms of CPU per request and 50 subrequests, D1 queries included. A JobRunner Durable Object runs paid work in bounded slices: each alarm handles at most 5 drafts, 3 email lookups or 12 agent polls, then schedules the next. Lead snapshots load in one query and research results save as one D1 batch.",
    },
    {
      title: "Agent research is a suggestion until a person approves it",
      body: "The Antigravity agent runs remotely in the background with only Google Search and URL Context: no Treg keys, no app files, no mailbox and no tool that can authorise spending. Its notes and source URLs come back unreviewed, the person edits and approves them, and unapproved notes are excluded from every drafting request. A test checks exactly that exclusion.",
    },
    {
      title: "The spam checker can't rewrite what you didn't write",
      body: "Gemini returns structured JSON with up to eight find-and-replace edits. The server keeps only edits that match the original text word for word and do not overlap, so the agents on the page can change a phrase you wrote but cannot slip in a sentence you didn't. A fallback model is used only when the primary returns 404, 429 or 503, and emails are not stored.",
    },
    {
      title: "An opener shows what it is based on",
      body: "LinkedIn lookup asks Gemini for three openers in structured output, and naming a source is a required field: a post, a news item, the website, the profile or the company, by index. The prompt forbids inventing posts, news or numbers, and with no posts or news it must personalise from role and company alone rather than pretend to have read anything. The source is shown next to each opener, so the person can check the hook before sending; the app shows it, it does not verify it.",
    },
    {
      title: "Sign-in that can't be guessed, outlived or locked",
      body: "Password guessing is capped at 5 attempts a minute per address and 60 overall, so an attacker can't lock the owner out. Sessions are random tokens stored hashed, last 8 hours and travel in an HttpOnly, SameSite=Strict __Host- cookie; changing the password or the Google client secret ends every session at once. Google sign-in uses OpenID Connect with PKCE and a state check, and admits only verified emails on an allowlist. The Gemini features have daily caps: 100 spam checks and 50 LinkedIn lookups.",
    },
    {
      title: "Nothing sends, and demo data can't pass for live",
      body: "There is no mailbox connection and no sending engine: a draft opens as a Gmail, Outlook or mailto compose link, or exports as CSV with spreadsheet formulas escaped. The labelled demo returns at most six fictional people at reserved .example domains and makes no provider calls; demo and live are never silently swapped, and a list keeps its original mode for good.",
    },
  ],
  results: [
    {
      label: "Live",
      body: "Deployed on Cloudflare's free plan at openreachout.harshith29124.workers.dev: a landing page, a login page with Google and password sign-in, and a workspace for research, lists, drafts, the spam checker and LinkedIn lookup. A push to main deploys it, and new database columns are added by the Worker itself on the first request after a deploy.",
    },
    {
      label: "Tested",
      body: "At the 1 December 2026 acceptance, 20 Rust integration tests passed against local HTTP fixtures, covering qualification and explicit enrichment, low-fit blocking, cache reuse and expiry, agent background polling, unapproved-context exclusion, cancellation without a provider request and an uncertain submission without a duplicate POST. Formatting and Clippy with warnings as errors passed, and the labelled demo flow was verified in a browser, including a 390 x 844 phone viewport. Against the running Worker, all 23 private API routes refuse a request without a session, and npm audit reports no known vulnerabilities in the Worker or the frontend.",
    },
    {
      label: "Honest scope",
      body: "The acceptance report records no paid cloud call and has not been updated for the lead tools added since, so the quality of live results is not claimed here. A found email or phone is the provider's best match, not a guarantee; the app shows the verdict and source for each. It is a single-owner workspace: everyone who signs in shares the same lists, drafts and budget.",
    },
  ],
  tech: [
    "Rust",
    "WebAssembly",
    "Axum",
    "TypeScript",
    "Cloudflare Workers",
    "Cloudflare D1",
    "Durable Objects",
    "SQLite",
    "React",
    "Vite",
    "Tailwind CSS v4",
    "Treg API",
    "Gemini Decisions API",
    "Antigravity Agent (Gemini Interactions)",
    "OpenAI Responses API",
    "Claude",
    "Firecrawl",
    "Google sign-in (OpenID Connect)",
  ],
  questions: [
    {
      q: "How do you stop an AI outreach agent from spending money you didn't approve?",
      a: "Make every paid step its own confirmed job with a ceiling the server enforces. OpenReachOut, built by Harshith Nayaka L, confirms a per-search maximum before any call, sends Treg a cost-ceiling header and a stable idempotency key on every request, and runs paid work in a Durable Object that resumes with the same keys, so nothing is charged twice. An uncertain model call is never retried automatically.",
    },
    {
      q: "Should an LLM decide which sales leads qualify?",
      a: "Let the model score and let code decide. In OpenReachOut, built by Harshith Nayaka L, Gemini Decision 1 returns a match probability, a fit score and a confidence for each lead, and the app applies the thresholds; a missing, malformed or low-confidence answer cannot approve paid email enrichment, and a fit score never counts as verifying an email address.",
    },
  ],
  metaDescription:
    "Agentic lead research, LinkedIn lookup and cited email openers on one Rust core in a Cloudflare Worker, with an approval gate on every paid step.",
  shot: {
    src: "/shots/openreachout-hero.416e445b.webp",
    small: "/shots/openreachout-hero-640.33e6488b.webp",
    width: 1600,
    height: 1000,
    alt: "OpenReachOut landing page with the headline 'Find the right people. Write the email they'll read.', a brief box, and a pill announcing LinkedIn lookup and the spam checker.",
  },
  gallery: [
    {
      src: "/shots/openreachout-hero.416e445b.webp",
      small: "/shots/openreachout-hero-640.33e6488b.webp",
      caption: "The landing page: describe an audience, or paste a LinkedIn profile.",
      alt: "OpenReachOut landing page with the headline 'Find the right people. Write the email they'll read.', a brief box, and a pill announcing LinkedIn lookup and the spam checker.",
    },
    {
      src: "/shots/openreachout-dashboard.db4c0e37.webp",
      small: "/shots/openreachout-dashboard-640.4ea57c2d.webp",
      caption: "The research workspace, with LinkedIn lookup and the spam checker in the sidebar.",
      alt: "OpenReachOut research workspace: a greeting, the brief box with lead counts, a spam checker card, overview and workload tiles, a Research pipeline panel listing Find, Score, Enrich, Context and Draft, and LinkedIn lookup in the sidebar.",
    },
    {
      src: "/shots/openreachout-linkedin.f3aa6f47.webp",
      small: "/shots/openreachout-linkedin-640.2875d11b.webp",
      caption: "LinkedIn lookup: one profile link in, an opener built on a real post out (example data).",
      alt: "LinkedIn lookup section with example data: a prospect card showing a recent post and company news, and a warm opener marked as based on their post.",
    },
    {
      src: "/shots/openreachout-plan.0e93fcf5.webp",
      small: "/shots/openreachout-plan-640.90841a36.webp",
      caption: "The agent workflow: review the plan and its cost before anything runs.",
      alt: "Agent workflow section: a four-step plan to reach 25 SaaS founders in India, each step with its price, and a Run plan button under the heading 'Plan it. Approve it. Watch it happen.'",
    },
    {
      src: "/shots/openreachout-mission.a1e2f93e.webp",
      small: "/shots/openreachout-mission-640.162802d6.webp",
      caption: "Mission control: every call on a timeline, and where the money went.",
      alt: "Mission control section: an agent graph of finder, qualifier, enricher and writer, a flame graph of a research run, and a 'Where the money went' breakdown per agent.",
    },
    {
      src: "/shots/openreachout-review.26a391a4.webp",
      small: "/shots/openreachout-review-640.9d3164a8.webp",
      caption: "Agent review: each suggested edit shows who made it and what it cost.",
      alt: "Agent review section: a draft email with suggested edits from Writer, Researcher and Editor agents, each labelled with its cost, under 'Agents suggest. You accept what reads like you.'",
    },
    {
      src: "/shots/openreachout-spam.8da99b4f.webp",
      small: "/shots/openreachout-spam-640.df964edc.webp",
      caption: "The spam checker: exact edits to your own words, spam risk 82 down to 12.",
      alt: "Spam checker section: a reviewed email with spammy phrases struck through and replacements underlined, and a spam risk score going from 82 to 12.",
    },
  ],
  links: [
    { label: "Open the live app", href: "https://openreachout.harshith29124.workers.dev/" },
    { label: "View on GitHub", href: "https://github.com/HarshithNayakaL/openreachout" },
  ],
};

const maestro: CaseStudy = {
  slug: "maestro",
  published: "2026-08-03T13:25:26Z",
  title: "Maestro",
  kicker: "Multi-model LLM orchestration",
  outcome:
    "Get frontier-quality answers out of free models by orchestrating them: a conductor routes one task across thinker, worker, and verifier roles, and shows its work at every step.",
  meta: [
    { label: "Type", value: "Open-source orchestration engine" },
    { label: "Pattern", value: "Conductor + Thinker / Worker / Verifier" },
    { label: "Stack", value: "Python + FastAPI, deployed" },
    { label: "Status", value: "Live & deployed" },
  ],
  problem: [
    "A single free model is uneven: strong on some tasks, unreliable on others, and impossible to fully trust because you can't see how it reached an answer. The obvious workaround, pay for a bigger model, isn't the interesting one.",
    "The interesting claim, backed by Sakana's TRINITY and Mixture-of-Agents research, is that intelligent orchestration beats raw model size. Maestro is a glass-box, open-source rebuild of that idea: not cheaper tokens (the models are already free), but better answers from them, with the reasoning made visible instead of hidden.",
  ],
  build: [
    "A Conductor model reads a task and assigns Thinker, Worker, and Verifier roles across a pool of free LLMs, then a Synthesizer produces the final answer. Crucially, the Verifier is always a different model family than the Worker, because LLM judges tend to favour their own kind: research on LLM-as-a-judge, from MT-Bench onward, has found that evaluators recognise their own generations and rate them higher.",
    "Every step appends to a structured, replayable decision-log, the plan, the routing rationale, each model's output, the verifier's verdict, token and latency cost. That log is the actual product: it's what a black-box orchestration layer can't give you.",
    "It's engineered to run in the real world on free tiers: a per-model token-bucket limiter enforcing both RPM and TPM, exponential backoff with jitter on 429s, and diversified fallback chains so one failed call never crashes a run. Models are swapped by editing one config file, never the orchestration code.",
    "It deploys publicly without leaking your quota: API-key auth, per-client rate limiting (globally consistent via Upstash Redis on serverless), security headers, input hardening, and strict CORS, with a startup self-audit that warns on unsafe production config.",
  ],
  pipeline: [
    {
      title: "Task",
      nodes: [
        { id: "task", label: "Task in", detail: "A single prompt / problem", kind: "input" },
      ],
    },
    {
      title: "Conduct",
      nodes: [
        { id: "conductor", label: "Conductor", detail: "Plan + routing rationale", kind: "model" },
      ],
    },
    {
      title: "Reason",
      nodes: [
        { id: "thinker", label: "Thinker", detail: "Strategy for the answer", kind: "model" },
        { id: "worker", label: "Worker", detail: "Produces the answer", kind: "model" },
      ],
    },
    {
      title: "Verify",
      nodes: [
        { id: "verify", label: "Verifier", detail: "Different model family; 1 bounded retry", kind: "gate" },
      ],
    },
    {
      title: "Deliver",
      nodes: [
        { id: "synth", label: "Synthesizer", detail: "Final answer", kind: "model" },
        { id: "log", label: "Decision-log", detail: "Every step, replayable", kind: "output" },
      ],
    },
  ],
  howItWorks: [
    {
      title: "The judge is never the same family as the worker",
      body: "LLM evaluators have been shown to recognise and favour their own generations, so a model grading its own family's output is compromised. Maestro's verifier is always a different model family than the worker, and a failed check triggers exactly one bounded retry rather than an open-ended loop.",
    },
    {
      title: "The decision-log is the product",
      body: "Every run emits a complete JSON log: the plan, why each model was routed where, each step's output and verdict, and the token/latency totals. You can replay and audit exactly how an answer was built, which is the whole point of a glass-box design.",
    },
    {
      title: "Built for free-tier limits, honestly",
      body: "Groq's free tier binds on tokens-per-minute, not requests. Maestro reserves estimated tokens before a call so it defers instead of getting 429'd, backs off with jitter when it does, and falls back across model families. Long-context steps route to Gemini's roomier budget.",
    },
    {
      title: "Swap models without touching code",
      body: "The model pool, role chains, and rate limits live in one config file; the orchestration logic never hard-codes a model ID. When the Groq catalog rotates, or a Llama model is retired, you edit config, not Python.",
    },
    {
      title: "Deployable without leaking your quota",
      body: "API-key auth, per-client rate limiting that stays consistent across serverless instances via Upstash Redis, security headers, input hardening, and a production self-audit that warns on wildcard CORS or mock mode left on. It's meant to be put on the public internet safely.",
    },
  ],
  results: [
    {
      label: "What it demonstrates",
      body: "Systems thinking about LLMs: routing, verification across model families, honest cost accounting, rate-limit engineering, and a security posture, all in service of making unreliable free models produce trustworthy, auditable output.",
    },
    {
      label: "Honest disclosure",
      body: "Maestro's conductor is prompt/rule-based, not a trained coordinator like Fugu's evolved model. It's a faithful re-creation of the concept, made open and transparent, not a claim to have reproduced the trained artifact. The benchmark harness is deliberately built to report where orchestration doesn't help.",
    },
    {
      label: "Status",
      body: "Open-source (MIT) and deployed live on Vercel, with a mock provider so the full flow, dashboard, and tests run offline with no API keys.",
    },
  ],
  tech: [
    "Python",
    "FastAPI",
    "Groq (Llama / Qwen / gpt-oss)",
    "Google Gemini",
    "Pydantic",
    "Token-bucket rate limiting",
    "Upstash Redis",
    "Vercel / Railway",
    "n8n",
  ],
  shot: {
    src: "/shots/maestro.0a5f6953.webp",
    small: "/shots/maestro-640.564490c1.webp",
    width: 1080,
    height: 1583,
    alt: "Maestro's main screen: the task box with a question typed into it, the Conductor, Consensus and Single mode selector, an optional API key field, and below them the orchestration timeline — Conductor, Thinker, Worker and a passing Verifier — each labelled with the model that ran it and its token and latency cost.",
  },
  questions: [
    {
      q: "How do you orchestrate multiple free LLMs to get a better answer?",
      a: "Split the task into roles and check the result with a different model. In Maestro, an open-source orchestration engine built by Harshith Nayaka L, a Conductor assigns Thinker, Worker and Verifier roles across a pool of free LLMs and a Synthesizer produces the final answer; the Verifier is always a different model family from the Worker, and a failed check triggers exactly one bounded retry. Every step goes into a replayable decision-log: the plan, the routing rationale, each output, the verdict, and token and latency cost.",
    },
    {
      q: "How do you handle Groq free-tier rate limits?",
      a: "Budget tokens before calling instead of recovering after failing. Groq’s free tier binds on tokens per minute rather than requests, so Maestro, built by Harshith Nayaka L, reserves estimated tokens through a per-model limiter that enforces both requests and tokens per minute, backs off exponentially with jitter on a 429, and falls back across model families. Long-context steps route to Gemini’s larger budget, and models are swapped in one config file rather than in code.",
    },
  ],
  metaDescription:
    "Multi-model orchestration engine: a conductor routes one task across thinker, worker and verifier roles, returning a verified answer with a full decision-log.",
  links: [
    { label: "Live app", href: "https://maestro-psi-neon.vercel.app/" },
    { label: "View on GitHub", href: "https://github.com/HarshithNayakaL/Maestro" },
  ],
  sources: [
    { label: "Sakana AI (Xu et al.), TRINITY: An Evolved LLM Coordinator (arXiv 2512.04695)", href: "https://arxiv.org/abs/2512.04695" },
    { label: "Wang et al., Mixture-of-Agents Enhances Large Language Model Capabilities (arXiv 2406.04692)", href: "https://arxiv.org/abs/2406.04692" },
    { label: "Zheng et al., Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (arXiv 2306.05685)", href: "https://arxiv.org/abs/2306.05685" },
    { label: "Panickssery et al., LLM Evaluators Recognize and Favor Their Own Generations (arXiv 2404.13076)", href: "https://arxiv.org/abs/2404.13076" },
  ],
};

const cannon: CaseStudy = {
  slug: "cannon",
  published: "2026-08-07T06:07:07Z",
  searchKicker: "Multi-agent personal assistant",
  title: "Cannon",
  kicker: "Multi-agent, not multi-task",
  outcome:
    "A personal assistant used daily, not demoed once: independent domain specialists that share infrastructure but deliberately never share context, with isolation enforced at the query rather than left to convention.",
  meta: [
    { label: "Type", value: "Multi-agent assistant, deployed" },
    { label: "Pattern", value: "Domain specialisation, not task orchestration" },
    { label: "Stack", value: "Next.js 16 + Vercel AI SDK 7" },
    { label: "Tests", value: "91 unit + 13 e2e specs" },
  ],
  problem: [
    "A single generalist chatbot wearing every hat is the easy build and the wrong one. Ask it about a workout and a work deadline in the same thread and it's carrying both contexts at once, with no real boundary between them, and no persona suited to either.",
    "The harder, more honest problem: build something used every day, not shown once. A fitness log with real training data behind it, a work board with real tasks on it, judged by whether it survives daily use, not by how it looks in a five-minute demo.",
  ],
  build: [
    "Cannon runs independent domain agents, each with its own persona, its own system prompt, its own tools, and its own retrieval scope. A fitness agent and a work agent share infrastructure but never share context. Cannon's own README draws the contrast directly: its sibling project Maestro splits a single task across collaborating roles; Cannon runs independent experts that don't collaborate at all. Different architecture, different problem.",
    "Isolation is enforced at the query, not by convention. The fitness agent can't read work documents even by accident: retrieval takes the agent id as an argument and the Postgres function filters on it internally, so there's no post-filter step a caller could forget to add. The memory store enforces the same boundary as a WHERE clause on the scan. Both paths are unit-tested with mirror-image queries.",
    "Provider fallback is modeled as a real interface, not a try/catch. A fallback model implements the AI SDK's provider interface and wraps Groq with Gemini behind it, so streaming, tool execution, and the UI stream protocol are all unaware a swap ever happened. It distinguishes two real failure modes — a call that never connects, versus one that connects and then errors mid-stream — and once real content is flowing, a failure is surfaced rather than silently restarted, because re-running a partially executed tool chain is worse than a visible error.",
    "Every external dependency has a working fallback, all the way down: no provider key and no database, and the app still boots, builds, passes its full test suite, and serves a working demo. Inference falls back to a scripted model implementing the real provider interface; embeddings fall back to a deterministic lexical embedder; storage falls back to a process-local store. That's what lets CI run true end-to-end tests with zero secrets, exercising the production code path instead of a mocked-out shortcut.",
  ],
  pipeline: [
    {
      title: "Route",
      nodes: [
        { id: "registry", label: "Agent registry", detail: "Explicit tab routing", kind: "logic" },
      ],
    },
    {
      title: "Specialise",
      nodes: [
        { id: "fitness", label: "Fitness agent", detail: "3 tools + RAG", kind: "model" },
        { id: "work", label: "Work agent", detail: "4 tools + RAG", kind: "model" },
      ],
    },
    {
      title: "Isolate",
      nodes: [
        { id: "scope", label: "Query-scoped retrieval", detail: "Agent id filters at the DB", kind: "gate" },
      ],
    },
    {
      title: "Infer",
      nodes: [
        { id: "groq", label: "Groq (primary)", detail: "Time-to-first-token budget", kind: "model" },
        { id: "gemini", label: "Gemini (fallback)", detail: "Different vendor, uncorrelated outage", kind: "model" },
      ],
    },
    {
      title: "Answer",
      nodes: [
        { id: "cards", label: "Typed tool-result cards", detail: "Not pasted JSON", kind: "output" },
      ],
    },
  ],
  howItWorks: [
    {
      title: "Isolation is a database filter, not a habit",
      body: "The fitness agent structurally cannot see work data. Retrieval takes the agent id as an argument the Postgres function filters on internally, and the memory store applies the same boundary as a WHERE clause — there's no separate post-filter step a caller could forget, and both paths carry mirror-image unit tests.",
    },
    {
      title: "A fallback chain that's a typed model, not a caught exception",
      body: "The fallback wraps Groq with Gemini behind it by implementing the AI SDK's actual provider interface, so every layer above it — streaming, tool execution, the UI stream protocol — stays unaware a swap happened. It separates a call that never connects from one that connects and fails mid-stream, and treats a mid-stream failure as something to surface, not silently retry, since re-running a half-executed tool chain is its own hazard.",
    },
    {
      title: "Fallbacks all the way down, so CI tests the real path",
      body: "No API key, no database, and the app still boots, builds, and serves a working demo: a scripted model standing in for inference, a deterministic lexical embedder standing in for embeddings, a process-local store standing in for Postgres. That's what makes it possible for CI to run true end-to-end tests with zero secrets against the production code path, not a mocked shortcut.",
    },
    {
      title: "The Prompt Inspector makes the engineering legible",
      body: "A docked panel shows the live system prompt driving the active agent, the tool signatures in scope, which provider actually answered, whether a fallback fired, and the retrieved chunks with their similarity scores. A real debugging aid that doubles as evidence for anyone reading the repo.",
    },
    {
      title: "No login, and that's a decision, not an oversight",
      body: "This is a single-user tool run by one person for their own training log and task board — a login screen would be friction with nothing behind it. Groq and Gemini already enforce their own free-tier ceilings, and the fallback chain already treats a 429 from either as a normal handoff, so there's no second rate limiter layered on top. The README states the tradeoff plainly: anyone with the URL can use the deployment, acceptable for a personal tool with an unlisted link, not something to hand to a wider audience without adding a gate back.",
    },
  ],
  results: [
    {
      label: "Tested, not just built",
      body: "91 unit tests cover the tools, the training maths, RAG scoping, chunking, all four failure modes of the fallback chain, and the store's filters and ranking. 13 end-to-end specs run twice each, desktop and mobile, against a real production build with zero provider keys — both agents' full tool loops, transcript isolation, the inspector, the responsive swap, theme persistence, and horizontal overflow at five breakpoints from 375px to 2200px.",
    },
    {
      label: "Deploys with nothing to configure",
      body: "Import the repo into Vercel with no environment variables set and it deploys and works immediately, seeded with fitness and work data. Real inference, real embeddings, and durable storage are opt-in upgrades layered on top of a system that already works without them.",
    },
    {
      label: "Honest about its own limits",
      body: "The README states its known limits directly rather than hiding them: no login (deliberate, for a single-user tool with an unlisted URL), no rate limiting beyond what Groq/Gemini already enforce, and no auto-routing between agents in v1, because a classifier that guesses wrong at 11pm is worse than an explicit tab.",
    },
  ],
  tech: [
    "Next.js 16 (App Router)",
    "Vercel AI SDK 7",
    "Groq + Gemini",
    "Supabase Postgres + pgvector",
    "TypeScript (strict)",
    "Vitest + Playwright",
    "GitHub Actions",
  ],
  shot: {
    src: "/shots/cannon.63aeed47.webp",
    small: "/shots/cannon-640.9b414900.webp",
    width: 1080,
    height: 1180,
    alt: "Cannon's dispatch view: a sidebar of domain desks (Dispatch, Fitness, Work, Finance, Learning, Race Engineer) beside an agent grid where each desk lists its own tool count and retrieval scope, plus a card inviting a new agent to be described and built.",
  },
  questions: [
    {
      q: "What is the difference between a multi-agent and a multi-task AI assistant?",
      a: "A multi-task assistant is one model wearing every hat and carrying every context at once; a multi-agent assistant runs independent specialists. Cannon, built and used daily by Harshith Nayaka L, runs a fitness agent and a work agent, each with its own persona, system prompt, tools and retrieval scope; they share infrastructure but never share context, and the isolation is enforced inside the database query itself. Its sibling project Maestro is the other pattern: collaborating roles splitting one task.",
    },
    {
      q: "How do you add an LLM provider fallback without breaking streaming?",
      a: "Model the fallback as a provider, not a try/catch. In Cannon, built by Harshith Nayaka L, the fallback implements the AI SDK’s provider interface and wraps Groq with Gemini behind it, so streaming, tool execution and the UI stream protocol never see the swap. It distinguishes a call that never connects from one that fails mid-stream, and surfaces a mid-stream failure rather than silently retrying, because re-running a half-executed tool chain is worse than a visible error.",
    },
  ],
  metaDescription:
    "Multi-agent assistant where every domain is an independent specialist with its own prompt, tools and retrieval scope, isolated at the query itself.",
  links: [
    { label: "Live app", href: "https://cannon-multi-agents.vercel.app" },
    {
      label: "View on GitHub",
      href: "https://github.com/HarshithNayakaL/cannon-multi-agents",
    },
  ],
};

const replydesk: CaseStudy = {
  slug: "replydesk",
  published: "2026-08-03T13:25:26Z",
  title: "ReplyDesk",
  kicker: "WhatsApp lead agent",
  outcome:
    "An interactive prototype of a WhatsApp lead agent that answers every inbound lead in seconds, with a live operations dashboard for the lead feed, pipeline, and response times.",
  meta: [
    { label: "Type", value: "Lead-response agent + dashboard" },
    { label: "Focus", value: "Speed-to-lead" },
    { label: "Role", value: "Solo build" },
    { label: "Status", value: "Interactive prototype" },
  ],
  problem: [
    "78% of customers buy from the business that responds first, yet the average small business takes around 29 hours to reply to a lead. By then the customer has already bought from someone faster.",
    "The gap isn't intent, it's operations. Leads arrive on WhatsApp at all hours, a human can't sit on the inbox 24/7, and every minute of delay is measurable lost revenue.",
  ],
  build: [
    "ReplyDesk is a WhatsApp lead agent that captures every inbound message and fires a first reply in roughly eight seconds, so no lead sits waiting. Around it sits a live operations dashboard, the piece that makes the automation legible to the person running it.",
    "The dashboard is the control room: a real-time lead feed, a pipeline breakdown of where each lead sits, a 'needs your attention' queue that surfaces the ones a human should actually touch, and response-time KPIs that keep the whole thing honest against that first-responder metric.",
    "It's a self-contained, interactive front-end prototype, you can simulate an incoming lead and watch it flow through capture, reply, and pipeline in real time, built to prove the interaction model and the operational value, not to be a finished SaaS.",
  ],
  pipeline: [
    {
      title: "Inbound",
      nodes: [
        { id: "msg", label: "WhatsApp message", detail: "A new lead arrives", kind: "input" },
      ],
    },
    {
      title: "Capture",
      nodes: [
        { id: "feed", label: "Into the lead feed", detail: "Logged in real time", kind: "logic" },
      ],
    },
    {
      title: "Respond",
      nodes: [
        { id: "reply", label: "Agent first reply", detail: "~8s, every time", kind: "model" },
      ],
    },
    {
      title: "Qualify",
      nodes: [
        { id: "route", label: "Score & route", detail: "Hot / warm / needs attention", kind: "gate" },
      ],
    },
    {
      title: "Operate",
      nodes: [
        { id: "dash", label: "Live dashboard", detail: "Feed, pipeline, KPIs", kind: "output" },
      ],
    },
  ],
  howItWorks: [
    {
      title: "Speed is the entire product",
      body: "The whole system is organized around one number: time to first reply. Answering in seconds instead of hours is the difference between winning the lead and losing it, so that metric sits front and center on the dashboard.",
    },
    {
      title: "A dashboard that shows the pipeline, not just a chat log",
      body: "Leads are broken down by stage so the operator can see the shape of the funnel at a glance, how many are hot, how many are cooling, where things are stuck, rather than scrolling an undifferentiated inbox.",
    },
    {
      title: "Automation that still asks for a human when it matters",
      body: "A 'needs your attention' queue pulls out the leads that genuinely require a person, so automation handles the volume while the operator spends their time only where it moves the needle.",
    },
    {
      title: "Built to be felt, not just described",
      body: "The prototype lets you simulate an incoming lead and watch it move through the system live, so the speed-to-lead value is something you experience in the interface rather than a claim in a slide.",
    },
  ],
  results: [
    {
      label: "What it proves",
      body: "Product sense around a real, quantified business problem: turning the 'respond first' statistic into an operational tool, and designing the dashboard an operator would actually run their day from.",
    },
    {
      label: "Honest scope",
      body: "This is a self-contained interactive front-end prototype with a simulate-lead demo, not a WhatsApp-connected production deployment. It's proof of the interaction and operations model, and it's honest about being exactly that.",
    },
  ],
  tech: [
    "WhatsApp (lead channel)",
    "LLM agent",
    "Real-time dashboard",
    "Vanilla JavaScript",
    "HTML / CSS",
  ],
  shot: {
    src: "/shots/replydesk.b0b90439.webp",
    small: "/shots/replydesk-640.d5fcd449.webp",
    width: 1080,
    height: 1310,
    alt: "ReplyDesk's lead operations dashboard: KPI tiles for average response time, leads today, hot leads, after-hours answers and percentage auto-handled; an 8-second agent reply compared against a 29-hour typical manual reply; and a live lead feed showing inbound WhatsApp messages with the agent's reply, a lead score, and whether each was auto-handled or routed to the owner.",
  },
  questions: [
    {
      q: "What does a WhatsApp AI lead agent do?",
      a: "It captures every inbound WhatsApp message and sends a first reply immediately, so no lead waits for a person. ReplyDesk, built by Harshith Nayaka L, replies in roughly eight seconds and pairs the automation with a live dashboard: a real-time lead feed, the pipeline by stage, a “needs your attention” queue for leads a human should handle, and response-time KPIs. It is an interactive front-end prototype with a simulate-lead demo, not a WhatsApp-connected production deployment.",
    },
  ],
  metaDescription:
    "Interactive prototype of a WhatsApp lead agent: a first reply in about eight seconds, with a live dashboard for the lead feed, pipeline and response-time KPIs.",
  links: [
    {
      label: "View on GitHub",
      href: "https://github.com/HarshithNayakaL/Whatsapp-Agent-Dashboard",
    },
  ],
};

const spectra: CaseStudy = {
  slug: "spectra",
  published: "2026-09-16T02:41:15Z",
  title: "SPECTRA",
  kicker: "AI search visibility audit",
  outcome:
    "Answers a narrower question than an SEO audit: what does an AI system actually understand about this site, what evidence supports that, and at which stage does a fact disappear?",
  meta: [
    { label: "Role", value: "Sole architect and engineer" },
    { label: "Stack", value: "Rust crawler, Bun/Hono API, React report" },
    { label: "Scoring", value: "spectra-v0.1, deterministic and versioned" },
    { label: "Status", value: "Deployed and public" },
  ],
  problem: [
    "Search visibility is a pipeline, not a page score. A fact can sit in the HTML and still vanish on the way to an answer — dropped by the crawler, lost in extraction, flattened in the semantic representation, misread by the model, or never retrieved. By the time you see the output, you cannot tell which of those happened.",
    "The tools on either side of this are unsatisfying. Conventional SEO tools inspect technical health and rankings, which is a different question. Generic AI-visibility checkers ask a model to grade a site and hand back a number nobody can audit — the score is the model's opinion, and there is no way to check its work.",
  ],
  build: [
    "SPECTRA keeps the evidence through every stage and measures deterministically on top of it. A Rust crawler does the hostile network work and emits structured evidence; TypeScript validates that at the process boundary; Gemini produces typed observations; and a separate scoring engine computes the numbers from registered checks only.",
    "The load-bearing rule is that the model never produces a score. It classifies the site and emits observations against a schema, and those become entities, relationships and claims that each reference the evidence they came from. Scoring consumes measured checks, never prose and never a model-authored number. That is what makes a result arguable rather than something you either believe or don't.",
    "Classification runs first and decides what is even worth checking. The system establishes the primary entity, archetype and purpose before selecting evaluation dimensions, so a restaurant is not marked down against checks meant for a B2B SaaS site. Irrelevant checks come back N/A and contribute to neither the earned points nor the denominator.",
  ],
  pipeline: [
    {
      title: "Crawl",
      nodes: [
        { id: "target", label: "Target URL", detail: "Validated and normalized", kind: "input" },
        { id: "dns", label: "DNS / IP safety", detail: "Rejects loopback, private, link-local, metadata", kind: "gate" },
        { id: "fetch", label: "Bounded fetch", detail: "Rust; 20 pages, depth 2, 2 MiB, 10s", kind: "logic" },
      ],
    },
    {
      title: "Evidence",
      nodes: [
        { id: "extract", label: "Extraction", detail: "Metadata, headings, JSON-LD, links, fingerprints", kind: "logic" },
        { id: "normalize", label: "Normalization", detail: "De-noise, keep evidence references", kind: "logic" },
        { id: "boundary", label: "Schema validation", detail: "Crawler output untrusted until validated", kind: "gate" },
      ],
    },
    {
      title: "Interpret",
      nodes: [
        { id: "classify", label: "Classification", detail: "Entity, archetype, purpose", kind: "model" },
        { id: "observe", label: "Typed observations", detail: "Schema-constrained; never scores", kind: "model" },
        { id: "graph", label: "Semantic graph", detail: "Entities, relationships, claims → evidence IDs", kind: "logic" },
      ],
    },
    {
      title: "Retrieve",
      nodes: [
        { id: "questions", label: "Question generation", detail: "From evidence-backed claims", kind: "model" },
        { id: "direct", label: "Direct evaluation", detail: "What the model understands unaided", kind: "model" },
        { id: "grounded", label: "Grounded retrieval", detail: "Optional; stored separately", kind: "model" },
      ],
    },
    {
      title: "Measure",
      nodes: [
        { id: "registry", label: "Dimension registry", detail: "Only registered checks can score", kind: "gate" },
        { id: "score", label: "spectra-v0.1", detail: "Weighted checks over a visible denominator", kind: "logic" },
        { id: "report", label: "Evidence-backed report", detail: "Survival stages, issues, repairs", kind: "output" },
      ],
    },
  ],
  howItWorks: [
    {
      title: "The model observes; it never scores",
      body: "Gemini classifies the site and emits observations against a response schema. Those are validated before anything downstream sees them, and the scoring engine accepts only typed checks from a controlled registry. An observation the registry does not know about cannot move the number. This is the difference between a score you can argue with and a score you can only accept.",
    },
    {
      title: "Every claim records where it died",
      body: "Each important claim carries a survival record across source, crawler, extraction, semantic graph, model understanding and retrieval — including the first stage that failed and why. That is the actual product: not 'your score is 62' but 'this fact is in your HTML and does not survive extraction'.",
    },
    {
      title: "Partial results stay useful",
      body: "A crawler failure is fatal, because without evidence there is nothing to measure. A model or grounding failure is not: the audit keeps the pages, metadata, structured data and every deterministic metric, and marks semantic evaluation unavailable. Without a Gemini key at all, the deterministic half still runs. Degrading to a blank page because one provider was down would have been the easy build and the useless one.",
    },
    {
      title: "The crawler is the security boundary, so it is Rust and it is paranoid",
      body: "It resolves and validates every destination and every redirect hop, rejecting non-HTTP schemes, embedded credentials, non-public addresses, oversized bodies and unsupported content types. Raw HTML never reaches the model. The defaults — 10s timeout, 2 MiB per response, 5 redirects, 20 pages, depth 2, concurrency 4 — are defense in depth, not a claim that arbitrary remote content is safe.",
    },
    {
      title: "Audits are immutable snapshots",
      body: "An audit is sealed on completion with its scoring version, so a re-scan is a second snapshot rather than an overwrite. Comparison aligns claims by normalized subject/predicate/object and evidence fingerprints and reports the deltas. Scores computed under different versions stay distinguishable instead of being silently mixed.",
    },
  ],
  results: [
    {
      label: "What it produces",
      body: "An evidence-linked report: the site's interpreted identity and purpose, an entity map, per-claim information-survival stages, retrievability and paraphrase stability, structured-evidence coverage, positioning bugs and the repairs for them — each traceable back to the source it came from.",
    },
    {
      label: "Why the scoring is deliberately dull",
      body: "spectra-v0.1 is weighted binary and ratio checks over a visible denominator. Each metric reports its version, calculation, applied and N/A checks, earned points and limitations. The initial weights are stated as engineering assumptions to be calibrated against labeled fixtures — not presented as science.",
    },
    {
      label: "Honest scope",
      body: "V1 has one production model provider, and search-grounded retrieval only runs where the configured Gemini API and model support it. The fixtures are test evidence, labeled as such, not dashboard metrics. The deployed build runs the Node compatibility crawler rather than the Rust binary, which it reports in the audit warnings rather than hiding.",
    },
  ],
  tech: [
    "Rust",
    "Bun + Hono",
    "React + Vite",
    "Gemini (schema-constrained)",
    "TypeScript monorepo",
    "PostgreSQL (production model)",
    "Deterministic scoring engine",
  ],
  shot: {
    src: "/shots/spectra.0f11b4f7.webp",
    small: "/shots/spectra-640.075e4be4.webp",
    width: 1079,
    height: 1738,
    alt: "SPECTRA's audit screen on a near-black canvas: an AEO badge over the heading \"Are you in the answer?\", fields for a site and for the questions buyers ask AI, a Gemini 3.1 Flash Lite model selector and a magenta Run audit button, above a panel reading \"27 checks, 4 layers, 1 score\" and a four-step explanation \u2014 crawl like an AI, ask like a buyer, read the answer, fix with code.",
  },
  questions: [
    {
      q: "How can I check whether my website appears in AI search answers?",
      a: "Ask an AI the questions your buyers ask, read what it answers, and trace why your facts do or do not survive — that is what SPECTRA, an AI search visibility (AEO) audit built by Harshith Nayaka L, does. It runs 27 checks across 4 layers and keeps the evidence at every stage, so a finding reads “this fact is in your HTML and does not survive extraction” rather than a bare score. The model classifies the site and emits typed observations; a separate deterministic engine computes every number from registered checks.",
    },
    {
      q: "Why do facts about my website disappear before an AI answers?",
      a: "Because search visibility is a pipeline, not a page score: a fact can sit in your HTML and still be dropped by the crawler, lost in extraction, flattened in the semantic representation, misread by the model or never retrieved. SPECTRA, built by Harshith Nayaka L, records for each important claim the first stage where it failed and why — across source, crawler, extraction, semantic graph, model understanding and retrieval — so a fix targets the stage that actually lost it.",
    },
    {
      q: "Can you trust an AI visibility score generated by an LLM?",
      a: "Not if the model produced the number, because a score that is a model’s opinion cannot be audited. In SPECTRA the model never produces a score: it emits observations against a schema, each tied to the evidence it came from, and a scoring engine computes results only from registered checks over a visible denominator. Every metric reports its version, calculation, applied and N/A checks, and its limitations.",
    },
  ],
  metaDescription:
    "AI search visibility (AEO) audit: asks AI what buyers ask, shows whether a site is in the answer, and scores 27 checks across 4 layers, each tied to evidence.",
  links: [
    { label: "Run an audit", href: "https://spectra-ai-aeo.vercel.app/" },
    { label: "View on GitHub", href: "https://github.com/HarshithNayakaL/spectra" },
  ],
};

const personalOsMcp: CaseStudy = {
  slug: "personal-os-mcp",
  published: "2026-09-16T02:41:15Z",
  title: "Personal MCP OS",
  kicker: "85-tool local execution layer",
  searchKicker: "85-tool local MCP server",
  outcome:
    "Gives an MCP client real hands on a machine — filesystem, shell, Git, browser, Android — behind a policy and approval layer that assumes the model will eventually ask for something it shouldn't.",
  meta: [
    { label: "Role", value: "Sole architect and engineer" },
    { label: "Surface", value: "85 MCP tools across Windows and Android" },
    { label: "Transport", value: "stdio adapter, loopback core, paired devices" },
    { label: "Status", value: "Runnable; local-first, no cloud dependency" },
  ],
  problem: [
    "An AI client that can only talk is limited to advice. One that can act is useful — and immediately dangerous, because the thing deciding what to run is a language model and the thing running it is your actual computer, with your files and your logged-in sessions.",
    "The usual answers are both bad. Lock it down to a toy sandbox and it cannot do the work you wanted. Give it unrestricted execution and you have handed a probabilistic system your user account. The interesting engineering is in the middle: full capability, with a boundary that a human controls and can inspect.",
  ],
  build: [
    "Personal MCP OS is a local execution layer with three processes. An MCP adapter speaks stdio to the client, one session per connection. A platform-independent core owns the device registry, routing, policy, approvals and audit. Separate agents — a Windows process and a native Kotlin Android companion — do the actual execution and are reached over authenticated transports.",
    "Capability is broad on purpose: 85 tools covering filesystem, shell and PowerShell, Git, a persistent Playwright Chromium, HTTP, clipboard, applications, and on Android the storage-access framework, intents, MediaStore and notification access. The tool reference is generated from the validated capability catalog rather than written by hand, so the documentation cannot drift from what the server actually exposes.",
    "Every capability declares a risk level — READ, WRITE, SENSITIVE or EXECUTE — and every argument shape is a Zod schema with unknown arguments rejected. Policy maps names or risk levels to allow, required or deny, with a capability override beating its risk level, and a missing policy entry requiring approval rather than defaulting open.",
  ],
  pipeline: [
    {
      title: "Client",
      nodes: [
        { id: "mcp", label: "MCP client", detail: "Any MCP-compatible client", kind: "input" },
        { id: "adapter", label: "stdio adapter", detail: "One session per connection", kind: "logic" },
      ],
    },
    {
      title: "Core",
      nodes: [
        { id: "validate", label: "Validate", detail: "Zod schema; unknown args rejected", kind: "gate" },
        { id: "route", label: "Route", detail: "Session preference; ambiguity rejected", kind: "logic" },
        { id: "policy", label: "Policy", detail: "Risk level and per-capability overrides", kind: "gate" },
      ],
    },
    {
      title: "Approval",
      nodes: [
        { id: "pending", label: "Approval required", detail: "Returns a request ID, not a result", kind: "gate" },
        { id: "human", label: "Human approves", detail: "Separate admin CLI and credential", kind: "input" },
        { id: "bound", label: "One-use grant", detail: "Bound to args, session, device; 5 min", kind: "gate" },
      ],
    },
    {
      title: "Execute",
      nodes: [
        { id: "windows", label: "Windows agent", detail: "Filesystem, shell, Git, Playwright, HTTP", kind: "logic" },
        { id: "android", label: "Android companion", detail: "SAF, intents, MediaStore, notifications", kind: "logic" },
      ],
    },
    {
      title: "Record",
      nodes: [
        { id: "audit", label: "SQLite audit", detail: "Mandatory; payload bodies omitted", kind: "output" },
        { id: "result", label: "Structured result", detail: "ok/data or typed error", kind: "output" },
      ],
    },
  ],
  howItWorks: [
    {
      title: "The model cannot approve its own request",
      body: "When a capability needs approval the call returns a request ID instead of a result. A human inspects the sanitized arguments in a terminal and approves through a separate admin CLI with its own credential — there is no MCP tool that grants approval. The grant is bound to the exact arguments, session, device and capability, expires in five minutes, and is consumed once. Re-running the same call needs a new one.",
    },
    {
      title: "Browser interaction is SENSITIVE by default, on principle",
      body: "Every click, key press, submit and download-triggering click requires approval, because a generic executor cannot infer what a website action does. There is deliberately no heuristic reading button text to decide a control looks harmless. `browser.evaluate` is implemented and denied by default: arbitrary page JavaScript removes the browser's confidentiality boundary and can reach page credentials.",
    },
    {
      title: "The security doc says what the boundary is not",
      body: "It states plainly that the program runs with the user's permissions, that approved shell commands, executable launches, Git hooks and page JavaScript can exceed the filesystem roots, and that command deny patterns are not a security boundary. Redaction is described as best effort. An execution layer that allows arbitrary commands cannot promise never to surface an unknown secret, and claiming otherwise would be the actual vulnerability.",
    },
    {
      title: "There are no credential-extraction tools, by omission",
      body: "Nothing exports cookies, passwords, storage state or auth headers. A persistent browser profile lets the browser use existing sessions without the server ever handing them over. Credentials are encrypted at rest — Windows DPAPI, Android Keystore AES-GCM — and the directories holding them are denied to the filesystem tools. Android notification retrieval returns metadata only, which keeps message bodies and OTPs out of reach.",
    },
    {
      title: "Nothing listens beyond loopback",
      body: "The core binds to loopback and requires a token on every endpoint except a one-use pairing route gated by a 128-bit, five-minute code. Browser-origin requests are rejected outright. The phone reaches the core through an adb reverse tunnel, so there is no LAN listener and no cloud relay. HTTP primitives resolve, validate and pin the destination address, block private ranges unless explicitly listed, and do not follow redirects.",
    },
    {
      title: "Timeout is not rollback",
      body: "The docs are explicit that a timed-out command, request or browser action may already have had an effect, and that the caller should check state before retrying a mutation. For a system whose whole job is side effects on a real machine, pretending a deadline undoes work would be the more dangerous simplification.",
    },
  ],
  results: [
    {
      label: "What it enables",
      body: "An MCP client can work a real machine end to end — read and edit files inside configured roots, run commands, drive Git, operate a persistent browser, and reach across to a paired Android device — without any of it leaving the machine or passing through a hosted service.",
    },
    {
      label: "Where the effort actually went",
      body: "Not the 85 tools; those are a catalog. The work is the boundary around them: risk classification, policy resolution, one-use approvals bound to exact arguments, canonical path checks for traversal and symlink escape, redaction, and a mandatory audit that records the action while omitting the payload.",
    },
    {
      label: "Honest scope",
      body: "This is a personal automation tool, not a hostile-code sandbox, and the documentation leads with that. Pairing tokens stay valid until local state is cleared and the daemon restarts — there is no remote revocation in V1. Path checks are not OS-level isolation against a local attacker racing filesystem operations.",
    },
  ],
  tech: [
    "Model Context Protocol (TypeScript SDK 1.30.0)",
    "TypeScript monorepo",
    "Kotlin (Android companion)",
    "Playwright Chromium",
    "Zod-validated capability catalog",
    "SQLite audit",
    "Windows DPAPI / Android Keystore",
  ],
  questions: [
    {
      q: "How do you safely give an AI agent access to your computer?",
      a: "Give it broad capability, then put a boundary around it that a human controls. In Personal MCP OS, built by Harshith Nayaka L, each of its 85 tools declares a risk level — READ, WRITE, SENSITIVE or EXECUTE — and policy maps it to allow, require approval or deny, with a missing entry requiring approval rather than defaulting open. An approval-gated call returns a request ID; a person approves it through a separate admin CLI, and the grant is bound to the exact arguments, expires in five minutes and is used once. No MCP tool can grant approval.",
    },
    {
      q: "Should an AI browser agent be allowed to click and submit on websites without approval?",
      a: "Not by default, because a generic executor cannot infer what a website action does. In Personal MCP OS, built by Harshith Nayaka L, every click, key press, submit and download-triggering click is classed SENSITIVE and needs human approval, and there is deliberately no heuristic that reads button text to decide a control looks harmless. Arbitrary page JavaScript is denied by default, since it removes the browser’s confidentiality boundary and can reach page credentials.",
    },
  ],
  metaDescription:
    "Local-first MCP execution layer: 85 tools across Windows and Android behind risk-based policy, one-use human approvals and a mandatory audit trail.",
  links: [
    {
      label: "View on GitHub",
      href: "https://github.com/HarshithNayakaL/personal-os-mcp",
    },
    {
      label: "Listed on Glama",
      href: "https://glama.ai/mcp/servers/HarshithNayakaL/personal-os-mcp",
    },
  ],
};

const octo: CaseStudy = {
  slug: "octo",
  published: "2026-10-04T16:45:37Z",
  title: "Octo",
  kicker: "Multi-agent research workspace",
  outcome:
    "A research workspace where a director agent hands questions to specialist agents with live web search and returns cited reports and structured company records, checks each citation itself, and takes questions by voice through Gemini Live. Built so a lost response can never turn into a second paid session.",
  meta: [
    { label: "Type", value: "Agent research workspace" },
    { label: "Providers", value: "OpenAI Agents API (primary), Google Antigravity (secondary)" },
    { label: "Voice", value: "Gemini Live, with push-to-talk and Gemini TTS as fallback" },
    { label: "Role", value: "Solo build" },
    { label: "Status", value: "Live on Vercel" },
  ],
  problem: [
    "Agent research tools are easy to demo and hard to trust. A report without dated sources can't be checked, a company list with an invented decision maker is worse than no list, and an agent that reads the open web will meet pages that try to give it instructions.",
    "The operational side is just as unforgiving. Hosted agent sessions are billed, so a server restart or a response lost in transit must never quietly start the same paid job twice.",
  ],
  build: [
    "Octo is a TypeScript workspace (React 19 and Express 5) built around the OpenAI Agents API. A research director delegates independent questions to specialist agents, at most two at a time: market, competitor, pricing and regulation specialists for market research, and company-discovery and company-evidence specialists for sales research. Google Antigravity on Gemini Interactions is the secondary provider. The public deployment runs on it by default, on a free tier, because every OpenAI run is billed: OpenAI is unlocked with an access word the server checks.",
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
      label: "Live",
      body: "Deployed on Vercel with Neon Postgres at octo-agents.vercel.app, on Gemini by default. On the live site, an open-research comparison of India's UPI and Brazil's Pix finished in about three minutes with seven primary sources, and its PDF, Word and Markdown downloads were valid files; the evidence check, Ask and community voices were run on the same report.",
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
    "Multi-agent research workspace on the OpenAI Agents API: specialist agents, cited reports checked against their sources, and a Gemini Live voice assistant.",
  shot: {
    src: "/shots/octo.505b1391.webp",
    small: "/shots/octo-640.da986adc.webp",
    width: 1080,
    height: 2268,
    alt: "Octo's live workspace overview: a sidebar with New research, All research, Reports, Ongoing research and Connections; the heading 'Research, with a wider lens'; a diagram of a research director above context, evidence, analysis and implications agents feeding one final report; nine cards on what a chat window can't do, from asking before it researches and checking its own citations to hearing what real people say; cards for the open, market intelligence, sales and ongoing research workflows; activity counts; a research table with a completed live Gemini run comparing UPI and Pix, marked with an evidence score of 50; and the Talk to Octo voice button in the bottom-right corner.",
  },
  links: [
    { label: "Live site", href: "https://octo-agents.vercel.app/" },
    { label: "View on GitHub", href: "https://github.com/HarshithNayakaL/octo" },
  ],
};

const airtableCompanyBriefs: CaseStudy = {
  slug: "airtable-ai-company-briefs",
  published: "2026-10-04T16:45:37Z",
  title: "AI Company Briefs",
  kicker: "32-node n8n workflow",
  searchKicker: "n8n workflow: Airtable to Google Docs",
  outcome:
    "Every morning, an AI brief on each company in an Airtable contact list, saved as its own Google Doc, with one Slack digest linking them all and naming any company it couldn't finish.",
  meta: [
    { label: "Type", value: "n8n workflow automation" },
    { label: "Flow", value: "Airtable → ChatGPT → Google Docs → Slack" },
    { label: "Role", value: "Solo build" },
    { label: "Status", value: "Live run on n8n 2.8.4" },
  ],
  problem: [
    "A contact list tells you who to talk to, not what their company does. Someone still has to look each company up, write a summary and put it where the team will find it, and a job like that, done by hand every morning, quietly stops happening.",
    "Automating it is easy to do badly. An AI call that times out, a Docs request that fails or a malformed answer can crash the whole run, or worse, produce a cheerful report with gaps nobody notices.",
  ],
  build: [
    "A 32-node n8n workflow with two entry points. Seed Contacts creates the Contacts table in Airtable (Name, Email, Company Name) if it doesn't exist and adds sample contacts at real companies. The daily 7:00 AM run reads every contact with pagination, groups them by company, and asks ChatGPT for a structured brief on each: overview, products and services, market, business model, notable facts, a sales angle and the contacts.",
    "Each brief becomes its own Google Doc through the Drive and Docs APIs, optionally shared with anyone who has the link or with one domain. The run ends with a single Slack digest: a link to every Doc, a confidence level, and any problem met along the way. Setup is one import and one CONFIG node, with no code changes.",
    "The AI step is treated as untrusted input. Briefs are requested in JSON mode, then parsed (including answers wrapped in code fences), checked for truncation and refusals, and validated before anything is written to Google.",
  ],
  pipeline: [
    {
      title: "Trigger",
      nodes: [{ id: "cron", label: "Daily 7:00 AM", detail: "Or Seed Contacts, run by hand", kind: "input" }],
    },
    {
      title: "Read",
      nodes: [
        { id: "config", label: "CONFIG check", detail: "Placeholders and ID formats", kind: "gate" },
        { id: "airtable", label: "Airtable contacts", detail: "Paginated, grouped by company", kind: "logic" },
      ],
    },
    {
      title: "Summarise",
      nodes: [
        { id: "openai", label: "ChatGPT brief", detail: "JSON mode, one per company", kind: "model" },
        { id: "validate", label: "Validate", detail: "Truncation, refusal, shape", kind: "gate" },
      ],
    },
    {
      title: "Write",
      nodes: [{ id: "docs", label: "Google Doc", detail: "Created, written, optionally shared", kind: "logic" }],
    },
    {
      title: "Report",
      nodes: [{ id: "slack", label: "Slack digest", detail: "Doc links, confidence, issues", kind: "output" }],
    },
  ],
  howItWorks: [
    {
      title: "CONFIG checks itself before anything runs",
      body: "A placeholder left in place or an ID in the wrong format, such as an Airtable base ID that isn't 17 characters starting with app, stops the run at the CONFIG node with a message that names the fix, before a single API call is made.",
    },
    {
      title: "API errors come back as data, translated into fixes",
      body: "Every HTTP node returns the full response instead of throwing, so each failure can be explained: a token missing the schema.bases:write scope, the Google Drive API not enabled, a bot that needs to be invited to the channel. The person reading the error is told what to change, not just what broke.",
    },
    {
      title: "Partial failure is reported; total failure is loud",
      body: "One company's timeout, truncated answer or Docs error is listed in the Slack digest while every other company is still delivered. If every summary fails, the run throws instead of finishing as a success with nothing in it, so the error-alert workflow fires.",
    },
    {
      title: "Retries only where they are safe",
      body: "Reads retry three times on network errors. Writes and AI calls are never retried automatically, so a flaky connection can't create duplicate Docs or pay for the same summary twice. Airtable writes go in batches of ten spaced 250 ms apart, inside Airtable's limit of five requests a second, and the Slack digest stays inside its block and character limits.",
    },
  ],
  results: [
    {
      label: "Live run",
      body: "On n8n 2.8.4 with real accounts: 10 contacts seeded, 7 companies summarised with gpt-5.4-mini, 7 Google Docs created, and the digest posted to Slack.",
    },
    {
      label: "Tested",
      body: "Validated inside a real n8n instance against strict mocks of Airtable, OpenAI, Drive, Docs and Slack: pagination, partial OpenAI failures (a 500, truncated output, fenced JSON, a dropped connection), Doc create and write failures, the Drive API disabled, the bot missing from the channel, an empty or missing table, placeholder config and the per-run company cap.",
    },
  ],
  tech: [
    "n8n",
    "Airtable API",
    "OpenAI Chat Completions (JSON mode)",
    "Google Drive API",
    "Google Docs API",
    "Slack API (Block Kit)",
    "JavaScript (Code nodes)",
  ],
  questions: [
    {
      q: "How do you automate company research from an Airtable contact list with n8n?",
      a: "With an n8n workflow that reads the list, groups the contacts by company, asks ChatGPT for a structured brief on each company, and writes every brief to its own Google Doc. The version Harshith Nayaka L built runs daily at 7:00 AM, posts one Slack digest linking every Doc, and reports any company it couldn't finish instead of failing the whole run. In a live run on n8n 2.8.4 it summarised 7 companies into 7 Google Docs.",
    },
  ],
  metaDescription:
    "n8n workflow that turns an Airtable contact list into a daily ChatGPT brief per company, one Google Doc each, and a Slack digest that reports any failures.",
  links: [{ label: "View on GitHub", href: "https://github.com/HarshithNayakaL/airtable-ai-company-briefs-n8n" }],
};

const youtubeScraperSheets: CaseStudy = {
  slug: "youtube-scraper-google-sheets",
  published: "2026-10-04T16:45:37Z",
  title: "YouTube to Sheets Scraper",
  kicker: "24-node n8n workflow",
  searchKicker: "n8n YouTube Data API scraper",
  outcome:
    "Turns search terms, videos, playlists and channels listed in a Google Sheet into one clean, de-duplicated row per video, using the official YouTube Data API instead of scraping pages that break.",
  meta: [
    { label: "Type", value: "n8n workflow automation" },
    { label: "Flow", value: "YouTube Data API v3 → Google Sheets" },
    { label: "Role", value: "Solo build" },
    { label: "Status", value: "Live run on n8n 2.8.4" },
  ],
  problem: [
    "Tracking YouTube videos in a spreadsheet usually means one of two bad options: copying details by hand, or an HTML scraper that breaks whenever YouTube changes its page and sits outside its terms of service.",
    "A sheet that is written to on a schedule has failure modes of its own: duplicate rows on every run, one broken input stopping all the others, and video titles a spreadsheet will happily treat as formulas.",
  ],
  build: [
    "A 24-node n8n workflow on the official YouTube Data API v3. What to scrape is managed from an Inputs tab: column A takes search words, a video URL (watch, youtu.be, Shorts or live), a playlist URL or a channel (@handle, /channel/ or /user/ URL); column B sets the most videos for that row, from 1 to 50; column C pauses a row. Every run writes back the last run time, a status with its reason, and the number of videos found.",
    "Each input is classified, channel handles are resolved to the channel's uploads playlist, searches and playlists are listed, and video details are fetched 50 IDs per call. Results land in a Videos tab, one row per video: title, channel, description, publish date, view, like and comment counts, duration, tags, thumbnail, IDs and URL, plus the input it came from and first-seen and last-updated dates.",
    "Re-runs update existing rows in place, keyed by video ID, so nothing is duplicated even when inputs overlap, and the original first-seen date is kept. The first run creates both tabs with headers and two example inputs, then scrapes them.",
  ],
  pipeline: [
    {
      title: "Trigger",
      nodes: [{ id: "cron", label: "Daily 6:00 AM", detail: "Or Run Scraper, by hand", kind: "input" }],
    },
    {
      title: "Prepare",
      nodes: [{ id: "tabs", label: "Open the sheet", detail: "Create tabs if missing", kind: "logic" }],
    },
    {
      title: "Plan",
      nodes: [{ id: "classify", label: "Classify inputs", detail: "Search, video, playlist, channel", kind: "logic" }],
    },
    {
      title: "Fetch",
      nodes: [
        { id: "resolve", label: "Resolve channels", detail: "@handle → uploads playlist", kind: "logic" },
        { id: "details", label: "Video details", detail: "50 IDs per API call", kind: "logic" },
      ],
    },
    {
      title: "Write",
      nodes: [
        { id: "write", label: "Batch write", detail: "Update in place, append new", kind: "gate" },
        { id: "status", label: "Per-row status", detail: "✅ / ⚠️ / ❌ with the reason", kind: "output" },
      ],
    },
  ],
  pipelineIntro:
    "The pipeline, end to end. Every stage assumes an input or an API call can fail, so the interesting work is in the checks, not just the happy path.",
  howItWorks: [
    {
      title: "One bad input never stops the others",
      body: "A private playlist, a deleted video, an unknown handle or a legacy /c/ URL gets a ❌ and the reason in its own row of the Inputs tab, and every other row is still scraped. Exhausted quota, an invalid key, a disabled API or a sheet that isn't shared each produce a message that names the fix.",
    },
    {
      title: "Writes can't smuggle in a formula",
      body: "Values are written with the RAW input option, so a video titled =HYPERLINK(…) stays text instead of becoming a live formula. Control characters are stripped and cell lengths are capped before anything reaches the sheet.",
    },
    {
      title: "It won't overwrite a tab it didn't create",
      body: "If the Videos tab already holds data this workflow didn't write, the run stops and asks for an empty tab or a different tab name rather than writing over someone else's work.",
    },
    {
      title: "Quota is guarded, not hoped for",
      body: "The free tier allows 10,000 units a day, a search costs 100 and most lookups cost 1. Video details are fetched 50 at a time, and a per-run cap on searches (20 by default) makes it impossible to spend the whole day's quota in one run.",
    },
  ],
  results: [
    {
      label: "Live run",
      body: "On n8n 2.8.4 with real accounts: 10 videos written to the sheet, and both inputs marked ✅.",
    },
    {
      label: "Tested",
      body: "Validated inside a real n8n instance against strict mocks of the YouTube and Sheets APIs: a first run on an empty sheet, eleven mixed input types, in-place updates, max-results clamping, formula injection, deleted videos, exhausted quota, a tab the workflow didn't create, empty inputs and a wrong sheet ID.",
    },
  ],
  tech: ["n8n", "YouTube Data API v3", "Google Sheets API", "JavaScript (Code nodes)"],
  questions: [
    {
      q: "How do you scrape YouTube video data into Google Sheets reliably?",
      a: "Use the official YouTube Data API v3 rather than scraping the page, which breaks when YouTube changes its layout. Harshith Nayaka L's n8n workflow reads search terms, video, playlist and channel URLs from an Inputs tab, fetches video details 50 at a time, and writes one row per video to Google Sheets, updating existing rows in place so re-runs never duplicate. Values are written as raw text so a title can't inject a formula, and each input row gets its own status and reason.",
    },
  ],
  metaDescription:
    "n8n workflow pulling YouTube videos, playlists and channels into Google Sheets through the official Data API: one row per video, no duplicates on re-runs.",
  links: [{ label: "View on GitHub", href: "https://github.com/HarshithNayakaL/youtube-scraper-google-sheets-n8n" }],
};

const slackWeeklyReport: CaseStudy = {
  slug: "slack-weekly-report-bot",
  published: "2026-10-04T16:45:37Z",
  title: "Slack Weekly Report Bot",
  kicker: "n8n Slack bot + error alerts",
  searchKicker: "n8n weekly outreach report",
  outcome:
    "Posts the week's outreach numbers to a private Slack channel every Monday at 9:00 AM, and refuses to post anything it can't stand behind: stale weeks, half-filled rows or a public channel.",
  meta: [
    { label: "Type", value: "n8n workflow + Slack bot" },
    { label: "Flow", value: "Google Sheets → Slack" },
    { label: "Role", value: "Solo build" },
    { label: "Status", value: "Live run on n8n 2.8.4" },
  ],
  problem: [
    "A weekly numbers post looks trivial until it goes wrong in front of the team: last week's figures reposted as this week's, a half-filled row reported as zero, or the report landing in a public channel it was never meant for.",
    "Those mistakes are worse than a missing report, because people act on the numbers they see.",
  ],
  build: [
    "A 14-node n8n workflow plus a Slack app manifest that creates the bot in about a minute. Every Monday at 9:00 AM, or on demand, it takes the week's leads contacted, replies, meetings booked and positive replies, either from a Weekly Metrics tab in Google Sheets with one row per week or from CONFIG, and posts them in exactly the requested plain-text format so notifications read correctly. The Slack view adds reply, positive and meeting rates and week-over-week change.",
    "Before posting, a preflight call to Slack checks that the channel exists, isn't archived, is private and has the bot as a member, and each failure says exactly what to do. If the Weekly Metrics tab is missing, the workflow creates it with headers and stops so the numbers can be filled in.",
    "A separate four-node error workflow posts any failed run to Slack with the failing node, the error and a link, and is shared by the other workflows.",
  ],
  pipeline: [
    {
      title: "Trigger",
      nodes: [{ id: "cron", label: "Monday 9:00 AM", detail: "Or Send Now, by hand", kind: "input" }],
    },
    {
      title: "Preflight",
      nodes: [{ id: "preflight", label: "Channel check", detail: "Exists, private, not archived, bot in", kind: "gate" }],
    },
    {
      title: "Read",
      nodes: [{ id: "sheet", label: "Weekly Metrics", detail: "Sheet tab, or numbers from CONFIG", kind: "logic" }],
    },
    {
      title: "Check",
      nodes: [{ id: "checks", label: "Data checks", detail: "Complete, numeric, not stale", kind: "gate" }],
    },
    {
      title: "Deliver",
      nodes: [
        { id: "post", label: "Post to Slack", detail: "Exact text + Block Kit", kind: "output" },
        { id: "verify", label: "Verify delivery", detail: "Fails loudly if rejected", kind: "gate" },
      ],
    },
  ],
  pipelineIntro:
    "The pipeline, end to end. Every stage assumes an input or an API call can fail, so the interesting work is in the checks, not just the happy path.",
  howItWorks: [
    {
      title: "Private is enforced, not assumed",
      body: "With requirePrivate on, the default, the report refuses to post to a public channel. The preflight runs before any numbers are read, so a wrong channel ID fails early with the fix spelled out.",
    },
    {
      title: "No bad numbers get posted",
      body: "Nothing is posted if the latest week has an empty or non-numeric cell, if the newest data is older than 14 days, or if the tab holds only headers. A report that can't be trusted is held back rather than sent.",
    },
    {
      title: "Forgiving about input, strict about output",
      body: "It accepts real date cells, ISO dates, day-first dates such as 05/10/2026 and numbers written with commas, and it flags impossible data such as more replies than leads contacted, while the posted text always matches the exact format.",
    },
    {
      title: "Failures reach a person",
      body: "Any failed run, from this workflow or the others that use it, is posted to Slack with the node that failed, the error and a link to the execution, so a broken schedule doesn't fail silently for weeks.",
    },
  ],
  results: [
    {
      label: "Live run",
      body: "On n8n 2.8.4 with real accounts, the report was posted to a private channel. The error-alert workflow was verified in production mode: a forced failure in a scheduled run posted an alert to Slack.",
    },
    {
      label: "Tested",
      body: "Validated inside a real n8n instance against strict mocks of the Slack and Sheets APIs: the exact text output, week-over-week deltas, the manual source, a missing tab, stale data, an incomplete row, a public channel, the bot not being a member, a channel that doesn't exist and a rejected post.",
    },
  ],
  tech: ["n8n", "Slack Web API (Block Kit)", "Google Sheets API", "Slack app manifest", "JavaScript (Code nodes)"],
  questions: [
    {
      q: "How do you post an automated weekly report to Slack with n8n?",
      a: "Schedule an n8n workflow to read the week's numbers, check them, and post with the Slack API. Harshith Nayaka L's version runs every Monday at 9:00 AM, reads leads contacted, replies, meetings booked and positive replies from Google Sheets, and posts them to a private channel. Before posting it confirms the channel is private and the bot is in it, and it refuses to post a week with missing, non-numeric or stale numbers.",
    },
  ],
  metaDescription:
    "n8n Slack bot that posts weekly outreach numbers to a private channel every Monday, and refuses to post stale, incomplete or public-channel reports.",
  links: [{ label: "View on GitHub", href: "https://github.com/HarshithNayakaL/slack-weekly-report-bot-n8n" }],
};

export const caseStudies: Record<string, CaseStudy> = {
  openreachout,
  spectra,
  "personal-os-mcp": personalOsMcp,
  craftconnect,
  brandforge,
  "brand-audit-platform": brandAuditPlatform,
  "creative-ops-pipeline": creativeOps,
  maestro,
  cannon,
  replydesk,
  "nova-ai": novaAi,
  octo,
  "airtable-ai-company-briefs": airtableCompanyBriefs,
  "youtube-scraper-google-sheets": youtubeScraperSheets,
  "slack-weekly-report-bot": slackWeeklyReport,
};

export const getCaseStudy = (slug: string): CaseStudy | undefined =>
  caseStudies[slug];
