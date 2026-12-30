import type { PipelineStage } from "./caseStudies";

/**
 * The service pages (/services/<slug>): one per kind of client, not one per
 * search phrase. Google's guidance (checked 30 December 2026) is that pages
 * made for every variation of a query are scaled content abuse, and that what
 * helps is first-hand material nobody else has. So each page has to earn its
 * place with its own argument and its own evidence from the two products or
 * this repository, and a sixth page needs a sixth argument.
 *
 * Services are what he takes on, never past client deliveries. No rates,
 * turnaround, support terms or results: he has not made those commitments.
 * Software and marketing factories say plainly what the working example is.
 */
export type Service = {
  slug: string;
  /** The <h1>, and the start of the search title. */
  title: string;
  searchTitle: string;
  /** 120-160 characters. */
  metaDescription: string;
  /** The offer in one passage that stands on its own when quoted. */
  lead: string;
  when: string[];
  /** Drawn as a figure when the service has a shape worth seeing. */
  stages?: PipelineStage[];
  stagesCaption?: string;
  sections: { h: string; p: string[] }[];
  get: string[];
  shot?: { src: string; small: string; alt: string; caption: string };
  /** Case studies this page draws on, linked under the evidence. */
  from: string[];
  questions: { q: string; a: string }[];
  published: string;
};

const aiProducts: Service = {
  slug: "ai-products",
  title: "In-house AI products",
  searchTitle: "In-House AI Product Development, End to End",
  metaDescription:
    "I build AI products your business owns and runs: the agents, backend, interface and tests, from a blank repo to launch. One engineer, end to end.",
  lead:
    "I build AI products that your business owns and runs. You bring the problem and the people who have it. I take it from a blank repository to something your team or your customers use: the agents, the backend, the interface, the tests and the deploy.",
  when: [
    "You know what the product should do for people, and nobody in the business to build it.",
    "Your team has stitched the job together from subscriptions and spreadsheets, and it has outgrown them.",
    "You have a demo that impresses people in a meeting and falls over when they use it.",
    "The product touches money, customers or other people's data, so \"the model usually gets it right\" isn't good enough.",
  ],
  sections: [
    {
      h: "The model is the smallest part",
      p: [
        "Calling a model is an afternoon's work. The product is everything around it: what happens when the answer is wrong, when a request times out halfway through something that costs money, when two people press the button at once, and when someone types what you didn't expect.",
        "Octo, my open-source research workspace, shows the proportions. Asking agents to research a question was the quick part. The harder part was opening every page a report cites to check the claim, making sure a lost response can't start a second paid session, and keeping the API key out of the browser. Its 140 backend tests cover the unglamorous parts: tokens, locks, usage limits and what happens when a provider fails.",
      ],
    },
    {
      h: "What I decide before writing code",
      p: [
        "First, what the most expensive mistake is. In OpenReachOut it was paying for a lookup nobody wanted and sending an email nobody had read. That answer shaped the whole product: every paid action states the most it can cost before it runs, and sending starts with a person's yes.",
        "Then, which decisions belong to the model and which belong to code. Models are good at reading, writing and finding. Limits, permissions and arithmetic go in code, where a confident answer can't talk its way past them.",
      ],
    },
  ],
  get: [
    "The running product, on infrastructure your business controls",
    "The source code and its tests",
    "The reasoning behind the main decisions, written down for whoever works on it next",
  ],
  shot: {
    src: "/shots/openreachout-list.f55ffd69.webp",
    small: "/shots/openreachout-list-640.4c154f2b.webp",
    alt: "OpenReachOut with example data: a list of people with their role, email status and buying signal, beside a drafted email waiting for approval.",
    caption: "OpenReachOut, one of my own products (example data). Agents, rules, backend and interface are a solo build.",
  },
  from: ["openreachout", "octo"],
  questions: [
    {
      q: "Who owns the code and the product?",
      a: "You do. It runs on accounts your business controls, and you get the source, the tests and the reasoning behind the decisions, so you're free to hire someone else to carry it on.",
    },
    {
      q: "Do I need a written specification first?",
      a: "No. A description of how the job is done today and what a good result looks like is enough to start. A detailed spec written before anyone knows where the product breaks is usually wrong in the places that matter.",
    },
    {
      q: "Can you build on the systems we already use?",
      a: "Usually, yes. Which model or cloud sits underneath is a wiring choice rather than a rebuild. My own products run on TypeScript, React, Rust, Express, Postgres and Cloudflare Workers, and my other public code is in Python, FastAPI and Next.js.",
    },
    {
      q: "Should we build this or buy something that exists?",
      a: "Buy it if an existing product does the job and you can live with how it works. Building makes sense when the job is specific to your business, when you need control over what the AI may do or spend, or when the product is something you'll sell. If buying is the better answer, I'll say so.",
    },
  ],
  published: "2026-12-30T17:30:00Z",
};

const agenticSystems: Service = {
  slug: "agentic-systems",
  title: "End-to-end agentic systems",
  searchTitle: "End-to-End Agentic Systems That Ask Before They Act",
  metaDescription:
    "AI agents that carry a whole job, with spending limits, checks and approvals held in code. How I design them, with examples from two real products.",
  lead:
    "I build agentic systems that carry a whole job from start to finish: agents that research, decide and act, with typed hand-offs between them. Spending limits, checks and approvals live in code, so an agent can prepare anything and still can't spend, send or publish without permission.",
  when: [
    "A job takes many steps across several systems, and a person spends the day moving information between them.",
    "You tried one long prompt or a single chatbot, and it loses the thread halfway through.",
    "The agent would have to spend money, contact people or change records, and you need to know it can't do that on its own.",
    "You need to see afterwards what each agent did, why, and what it cost.",
  ],
  stages: [
    { title: "Plan", nodes: [{ id: "goal", label: "A goal in plain words", detail: "With a limit attached", kind: "input" }] },
    { title: "Work", nodes: [{ id: "agents", label: "Agents, one job each", detail: "Typed hand-offs", kind: "model" }] },
    { title: "Check", nodes: [{ id: "check", label: "Code checks the claim", detail: "Against the source", kind: "gate" }] },
    { title: "Ask", nodes: [{ id: "yes", label: "A person says yes", detail: "Before money or email", kind: "gate" }] },
    { title: "Act", nodes: [{ id: "act", label: "One action, recorded", detail: "Safe to repeat", kind: "output" }] },
  ],
  stagesCaption: "The shape both of my products share. The two gates are code and a person, never another prompt.",
  sections: [
    {
      h: "An instruction is not a limit",
      p: [
        "The common way to control an agent is to tell it the rules: never spend more than this, always ask first. That works until a long conversation, an odd input or a hostile web page pushes the instruction out of the way. A limit has to sit somewhere the agent can't reach.",
        "In OpenReachOut, three agents share the work: Scout finds people, Quill writes and Relay sends. They go through the same routes a person's clicks do. When one wants to spend, it puts up a card with the price and stops. Changing an agent's instructions can change how it works, but it can't remove that step, because the step isn't in the instructions.",
      ],
    },
    {
      h: "Checking the agent with something other than an agent",
      p: [
        "Asking a second model whether the first one was right catches some errors and shares the rest. Where a plain check exists, I use it. When OpenReachOut's AI reports a person it found on a web page, code looks for that name on that page. When Octo writes a claim with a source, code opens the source and marks the claim supported, partly supported or not found.",
        "A page that can't be opened is reported as \"could not check\". It never counts as a pass, and the reader can see it.",
      ],
    },
    {
      h: "What happens when it stops halfway",
      p: [
        "Agents run for minutes, and things fail in minutes. The dangerous case is a paid request whose answer never arrives: retry it and you may pay twice, ignore it and you may lose the work. Octo looks for the session it may already have started before it creates another, and stops for a person if it can't tell. OpenReachOut never resends an email whose outcome it doesn't know.",
      ],
    },
  ],
  get: [
    "The agents, and the rules, limits and approvals they run inside",
    "A record of what each run did and what it cost",
    "Tests for the failures that cost money: lost responses, duplicate requests and refused permissions",
    "The source code",
  ],
  shot: {
    src: "/shots/openreachout-crew.6f3faec4.webp",
    small: "/shots/openreachout-crew-640.64594733.webp",
    alt: "A chat between OpenReachOut's agents: Scout reports the people it found, Quill has openers ready for review, and Relay reports what was sent after approval.",
    caption: "OpenReachOut's crew handing work along and asking before anything goes out (example data).",
  },
  from: ["openreachout", "octo"],
  questions: [
    {
      q: "What is the difference between an agentic system and a chatbot?",
      a: "A chatbot answers. An agentic system finishes a job: it plans the steps, uses other systems, checks the results and acts, then asks a person at the points where a mistake would be expensive.",
    },
    {
      q: "How do you stop an AI agent from doing something it shouldn't?",
      a: "Put the permission in code instead of the prompt. The agent can ask for an action, and code decides whether it's allowed, within what limit, and whether a person has to approve it first. In OpenReachOut that applies to every paid step and every email.",
    },
    {
      q: "How many agents does a system need?",
      a: "As few as the job allows. A separate agent earns its place when it needs different access, different instructions, or shouldn't be judging its own work. Splitting further adds hand-offs, and hand-offs are where work gets lost.",
    },
    {
      q: "Can it work with the AI assistants our team already uses?",
      a: "Yes, if it's built for that. OpenReachOut's functions can be used from Claude, ChatGPT and other assistants through the Model Context Protocol, and the same limits and approvals apply there.",
    },
  ],
  published: "2026-12-30T17:30:00Z",
};

const softwareFactories: Service = {
  slug: "software-factories",
  title: "Software factories",
  searchTitle: "AI Software Factories: Agents Build, Checks Decide",
  metaDescription:
    "A software factory is a production line where AI agents write and test code and automated checks decide what ships. What it takes, and how I build one.",
  lead:
    "A software factory is a production line for software. A specification goes in, AI agents plan the work, write the code, test it and review each other's changes, and automated checks decide what is fit to ship. I build the line itself: the specifications, the checks, the limits and the point where a person approves.",
  when: [
    "Your developers already use coding agents, and reviewing the output has become the slow part.",
    "You have a long list of similar work: migrations, integrations, tests, repeated changes across many repositories.",
    "Agent-written code looks right in review and breaks later, and you want that caught before it merges.",
    "You want more software shipped without giving up a person's sign-off on what goes live.",
  ],
  stages: [
    { title: "Specify", nodes: [{ id: "spec", label: "What correct means", detail: "Written down first", kind: "input" }] },
    { title: "Build", nodes: [{ id: "build", label: "Agents write code", detail: "In isolated copies", kind: "model" }] },
    { title: "Check", nodes: [{ id: "tests", label: "Tests and rules", detail: "Out of agents' reach", kind: "gate" }] },
    { title: "Review", nodes: [{ id: "review", label: "Fresh reviewer", detail: "Not the author", kind: "model" }] },
    { title: "Ship", nodes: [{ id: "ship", label: "A person approves", detail: "Then it deploys", kind: "gate" }] },
  ],
  stagesCaption: "The line I'd build first. A failed check sends the work back with the reason attached.",
  sections: [
    {
      h: "Writing code is no longer the slow part",
      p: [
        "Agents can produce a change in minutes. Whether that change is right takes as long as it ever did, so a team that adds agents without adding checks ends up with a longer review queue and more tired reviewers. The value of a factory is in its checks. The agents are the easy part to replace.",
        "That changes where the work goes. Instead of reading every line, people decide what correct means and turn it into something a machine can test. If a rule matters and nothing enforces it, an agent will eventually break it, politely and with a good explanation.",
      ],
    },
    {
      h: "A small one you can inspect: this website",
      p: [
        "I build with Claude Code and OpenAI Codex, and the site you're reading is built that way. Its repository is public. A rules file tells any coding agent how the project works, and the build then enforces the rules that matter whether or not the agent read them.",
        "The build refuses to publish if a page links somewhere that doesn't exist, if the structured data claims something a reader can't see, if a changed page keeps its old date, or if a retired fact comes back. Most of those checks exist because the mistake got through once. That's the habit I'd bring to your line: when something slips past, the fix is a new check, so the same mistake can't reach production twice.",
        "It's one site, not a company's codebase, and I'd rather say that than dress it up. The principle holds at a larger size; the specifications and tests are what grow.",
      ],
    },
    {
      h: "Lights out, or a person at the end?",
      p: [
        "Some teams describe a dark factory, where no person writes or reads the code. I wouldn't start there. It only works when the checks are complete enough to stand in for judgement, and very few codebases have that on the first day.",
        "I'd start with one kind of work, a person approving every change, and a record of what the checks caught and what they missed. The approval can move further back once that record says it's safe.",
      ],
    },
  ],
  get: [
    "The production line, running in your own repositories and accounts",
    "A rules file and specification format your agents and your people both use",
    "Automated checks written from the mistakes your codebase really makes",
    "Limits on what agents can reach, spend and merge",
  ],
  from: ["octo", "openreachout"],
  questions: [
    {
      q: "What is an AI software factory?",
      a: "It's a system where AI agents do most of the building and automated checks decide what is fit to ship. People write the specifications, design the checks and approve the result. The term covers everything from one automated workflow to a line that runs without anyone reading the code.",
    },
    {
      q: "Is a software factory the same as using Claude Code or Codex?",
      a: "No. A coding agent is a worker on the line. The factory is what surrounds it: how work arrives, what the agent may touch, which checks run, who reviews, and what happens when something fails.",
    },
    {
      q: "Does a software factory replace developers?",
      a: "It moves them. Less time goes on typing code and more on deciding what correct means, designing checks and handling what the line can't. A factory without people who understand the codebase produces the wrong thing faster.",
    },
    {
      q: "What do we need in place before starting?",
      a: "Version control, a way to run the tests automatically, and one type of work that repeats. Missing tests aren't a blocker, but they become the first thing to build, because without them nothing can tell good output from bad.",
    },
  ],
  published: "2026-12-30T17:30:00Z",
};

const marketingFactories: Service = {
  slug: "marketing-factories",
  title: "Marketing factories",
  searchTitle: "AI Marketing Factories With an Approval Gate",
  metaDescription:
    "A marketing factory is a line of AI agents that research, write, check and prepare campaigns, with a person approving what goes out. How I build them.",
  lead:
    "A marketing factory is a production line for marketing. AI agents research the audience, draft the material, check it against your facts and your brand, and prepare it for each channel, and a person approves what goes out. I build the line, with the checks and the spending limits held in code.",
  when: [
    "Your team spends more time producing and reformatting than deciding what to say.",
    "You publish for several brands or channels, and keeping them consistent is a job in itself.",
    "You tried generating content with AI and got more of it, not better.",
    "You want outreach that is researched and personal, without handing your sender address to a robot.",
  ],
  stages: [
    { title: "Research", nodes: [{ id: "research", label: "Who, and why now", detail: "From real sources", kind: "model" }] },
    { title: "Draft", nodes: [{ id: "draft", label: "Written to be edited", detail: "In your voice", kind: "model" }] },
    { title: "Check", nodes: [{ id: "facts", label: "Facts, brand, spam", detail: "Before anyone reads it", kind: "gate" }] },
    { title: "Approve", nodes: [{ id: "approve", label: "A person says yes", detail: "Or edits it", kind: "gate" }] },
    { title: "Send", nodes: [{ id: "send", label: "Out, at your pace", detail: "Under a daily limit", kind: "output" }] },
  ],
  stagesCaption: "Research comes first and approval comes last. Skip either and you have a spam machine.",
  sections: [
    {
      h: "More content is the wrong goal",
      p: [
        "Any model can write a hundred posts by lunchtime. Readers ignore them, and search engines have a policy against them: Google treats large amounts of unoriginal pages made to rank as spam, however they were produced.",
        "So the measure I'd design around is how much your people can stand behind, and how little of their day it takes. The agents do the gathering, the first draft and the reformatting. Your team supplies what a model can't: the opinion, the example only you have, and the decision to publish.",
      ],
    },
    {
      h: "I built one for a single channel: email",
      p: [
        "OpenReachOut is that line for outreach. You describe who you want to reach. Agents read company sites, find people who fit, and look for a reason to write now, such as a company hiring for the role you help with. Each reason keeps the quote and the link it came from, so the first line of the email rests on something true.",
        "Then the gates. Code checks that each person is really on the page they were credited to. A spam checker scores the draft and offers exact fixes. You set a weekly number and a weekly spending cap, and nothing is sent until you approve it.",
      ],
    },
    {
      h: "Making it sound like you",
      p: [
        "Generated writing has habits, and readers have learned to spot them. I publish an open-source agent skill called humanizer that looks for those habits and scores a draft. Its most useful rule is a refusal: it won't invent a detail to make the writing feel more specific. A factory needs that rule too. If a draft needs a customer story, the line should ask you for one.",
      ],
    },
  ],
  get: [
    "The line itself, from research to a finished draft waiting for approval",
    "Checks for your facts, your brand rules and each channel's limits",
    "Approval and spending limits that no agent can skip",
    "A record of what went out, what it was based on and what it cost",
  ],
  shot: {
    src: "/shots/openreachout-goals.5f054fca.webp",
    small: "/shots/openreachout-goals-640.7f3a95b8.webp",
    alt: "A standing goal in OpenReachOut as a flow: every day at 9:00, ten a week with a two dollar cap; find new people and check their signals; write openers; then 'Send 6 emails?' with an Approve button.",
    caption: "A standing goal in OpenReachOut: a weekly number, a weekly cap, and an approval at the end (example data).",
  },
  from: ["openreachout"],
  questions: [
    {
      q: "What is a marketing factory?",
      a: "It's a line of AI agents that produces marketing in stages: research, drafting, checking and preparing each channel, with a person approving the result. The idea follows software factories, where agents do the work and checks decide what is good enough. The term is new, and people use it loosely.",
    },
    {
      q: "Will Google penalise content made this way?",
      a: "Google's policy is about value, not about who typed it. Using AI to produce many pages without adding anything for readers can break its spam policy. Using it to research and draft material that a person improves and stands behind doesn't, and that's the kind of line I'd build.",
    },
    {
      q: "Can it publish without anyone checking?",
      a: "It could be built that way, and I'd advise against it. One wrong claim under your brand costs more than the approval step saves. Low-risk work, such as resizing an approved image, can run on its own.",
    },
    {
      q: "Which channel should we start with?",
      a: "The one where your team repeats the same steps every week and can already tell good from bad. That judgement becomes the first set of checks. Outbound email is a common choice because the steps are clear.",
    },
  ],
  published: "2026-12-30T17:30:00Z",
};

const technicalPartner: Service = {
  slug: "technical-partner",
  title: "Technical partner for agencies",
  searchTitle: "AI Technical Partner for Agencies and Consultancies",
  metaDescription:
    "You keep the client and the brief. I take the technical side of the AI product: scope, architecture, build and handover, with the code yours to give.",
  lead:
    "I work with agencies and consultancies as the technical partner behind an AI product. You keep the client, the brief and the relationship. I take the technical side: what is realistic, how it should be built, the build itself, and a handover your client can live with.",
  when: [
    "A client asked for an AI product and your team is strong on everything except building it.",
    "You need someone technical before you answer a brief, to say what is possible and what isn't.",
    "A promising AI project has stalled at the demo stage.",
    "You want to offer agentic systems to clients without hiring a team first.",
  ],
  sections: [
    {
      h: "The most useful thing I can do is early",
      p: [
        "AI projects tend to go wrong in the proposal. Someone promises that the agent will handle everything, and nobody asks what happens when it's wrong. By the time an engineer is involved, the promise is already in the contract.",
        "I'd rather read the brief before you answer it. I'll tell you which parts are straightforward, which are likely to break, and which should be described to the client as an experiment. That conversation is awkward for ten minutes, and it can save the project.",
      ],
    },
    {
      h: "How the work divides",
      p: [
        "You own what the client needs, how it should feel, and the relationship. I own how it works: architecture, agents, backend, interface and tests. Where the two meet, such as deciding what the AI may do without asking, we decide together, because that's a product decision as much as a technical one.",
      ],
    },
    {
      h: "Evidence you can put in front of a client",
      p: [
        "Clients ask how they can trust it, and \"we tested it\" is a weak answer. I build so there's something to show: the source behind each claim, the price before each paid step, and a record of what the agents did. Octo gives every report an evidence score, and shows which claims it couldn't verify.",
        "My client projects belong to the businesses I built them for, so I don't show or name them. You can judge my work from OpenReachOut and Octo, and Octo's code is public.",
      ],
    },
  ],
  get: [
    "A technical read of the brief: what's realistic, what's risky and what I'd leave out",
    "The product, built end to end",
    "The source, the tests and the reasoning, ready to pass to your client",
  ],
  shot: {
    src: "/shots/openreachout-steps.a058d1e8.webp",
    small: "/shots/openreachout-steps-640.24eca35b.webp",
    alt: "Three panels from OpenReachOut: a brief turned into titles, place, stage and size; two buying signals with their sources; and a drafted opener that has passed the spam check.",
    caption: "OpenReachOut's three steps (example data): the brief, the evidence with its sources, and the checked draft.",
  },
  from: ["octo", "openreachout"],
  questions: [
    {
      q: "Can you help before we've won the project?",
      a: "Yes, and that's often the best time. Send me the brief and I'll tell you what I'd build, what I'd leave out and which promises I'd avoid making.",
    },
    {
      q: "Do we need technical people on our side?",
      a: "No. You need someone who knows what the client wants and can make decisions. I explain the technical choices in plain language, including the ones where every option has a cost.",
    },
    {
      q: "What do we hand to the client at the end?",
      a: "The running product, the source code, the tests and a written explanation of the main decisions, so your client can keep it going with whoever they choose.",
    },
    {
      q: "What kinds of project suit this?",
      a: "Products where AI does a real part of the job: research, drafting, reviewing, outreach or work across several systems. For a site or an app with no AI in it, another developer will serve your client better.",
    },
  ],
  published: "2026-12-30T17:30:00Z",
};

export const services: Service[] = [aiProducts, agenticSystems, softwareFactories, marketingFactories, technicalPartner];

export const getService = (slug: string): Service | undefined => services.find((s) => s.slug === slug);
