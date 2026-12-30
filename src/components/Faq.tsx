/**
 * The FAQ, in my voice, in the words people actually use. The first version
 * was written for a parser: keyword-stuffed questions nobody types ("Can I
 * hire an AI automation engineer in Bangalore for marketing workflows?"),
 * third-person answers under first-person questions, and lines like "Harshith
 * Nayaka L is one". A Google AI Mode audit showed what real searches look
 * like — short, blunt, about cost, fit and whether something works — and that
 * the stiff answers were not being cited anyway.
 *
 * So: questions a client or another engineer would really ask, first person
 * throughout, and a first sentence that answers on its own, because that is
 * the sentence an answer engine lifts. Every fact traces to a project page, and
 * services are described as what he offers, never as past client deliveries.
 *
 * This list is the single source for the visible FAQ, the FAQPage schema, the
 * markdown twins, llms-full.txt, the API and the A2A agent. Every question is
 * visible, never schema-only. No rates, turnaround or promises: the pricing
 * question is answered honestly by saying there is no rate card.
 */
export const faqs: { q: string; a: string }[] = [
  {
    q: "Who are you?",
    a: "I'm Harshith Nayaka L, an AI engineer in Bengaluru (Bangalore), India. I build AI products end to end. The two I'm building now are OpenReachOut, an outbound product that goes from describing who to reach to sending the email, and Octo, an open-source research workspace that checks its own citations. I also lead AI engineering at DemandNXT, where I own AI work across its six B2B brands.",
  },
  {
    q: "What can I bring you in to build?",
    a: "Whole products. That means in-house products your business owns and runs, end-to-end agentic systems that carry a whole job, and software factories where agents plan, write, test and review code with a person approving what ships. I take the technical side from the first scope to the handover.",
  },
  {
    q: "What does working with a technical partner look like?",
    a: "You bring the problem and the people who have it, and I own how it gets built. You describe how things run today and what a good result looks like. I tell you how I'd structure it and which parts are most likely to break, then I build it and hand it over with the source, the tests and the reasoning behind the decisions.",
  },
  {
    q: "I run an agency or consultancy. Can you build a product for our client?",
    a: "Yes, that's one of the ways I work. You keep the relationship and the brief, and I'm the technical partner behind it: architecture, agents, backend, interface and handover.",
  },
  {
    q: "What is a software factory?",
    a: "A production line for software, run by agents. A spec goes in, agents plan the work, write the code, test it and review each other's changes, and a person approves what ships. What makes one useful is the checking: limits, tests and approvals held in code, so output that looks right but isn't gets stopped before it merges.",
  },
  {
    q: "What is an end-to-end agentic system?",
    a: "One where agents carry a whole job instead of a single step, and code keeps them honest along the way. OpenReachOut is an example: agents research the web, check contact details, draft the emails and send them, while spending limits, checks and approvals stay in code where an agent can't change them.",
  },
  {
    q: "Are you an AI engineer or a product engineer?",
    a: "An AI engineer today, heading toward product engineering. I already work on what a product should do as well as how it runs: OpenReachOut and Octo are my own products, from the idea to the interface. AI engineering is how I build them.",
  },
  {
    q: "Are you available for freelance work?",
    a: "Yes. Email me at harshith28124@gmail.com, or use the contact form on this site, which goes to the same inbox.",
  },
  {
    q: "How much do you charge?",
    a: "There's no rate card on this site, on purpose: the price depends entirely on what needs building, and a number on a page can't know that. Email me what you're trying to do and we can talk about it.",
  },
  {
    q: "What do you need from me to get started?",
    a: "A rough description of how the process works today and what a good result would look like. Not a spec: a spec written before anyone knows where it breaks is usually wrong. From that I can tell you how I'd structure it and which parts are most likely to fail.",
  },
  {
    q: "Do you build the whole product, or just the AI part?",
    a: "The whole product. The model is usually the smallest part: someone still has to build the API, the database, the interface people use and the tests that stop it breaking. OpenReachOut runs on a Rust core with a React interface, and Octo has its own backend, database, voice assistant and 140 backend tests.",
  },
  {
    q: "Do I get the source code?",
    a: "Yes. You get the source, the tests and the reasoning behind the decisions, which is the part that's otherwise lost six months later.",
  },
  {
    q: "How do you stop AI from hallucinating and making things up?",
    a: "You can't stop a model from hallucinating, but you can stop what it invents from reaching your users. I ground the model in real sources, and I let code make the final call. In Octo, code opens every page a report cites and marks each claim as supported, partly supported or not found. In OpenReachOut, when the AI finds a person's name on a web page, code checks that the name is really there.",
  },
  {
    q: "How do you keep an AI agent from spending money or acting on its own?",
    a: "Put the limit in code, where the agent can't argue with it. In OpenReachOut every paid step names the most it can cost and waits for a yes, and emails go out one at a time from your own Gmail only after you confirm them. In Octo, the voice assistant can fill in a research brief but never start it.",
  },
  {
    q: "I'm looking for an AI engineer in Bangalore. What should I actually check?",
    a: "Check things you can verify rather than a skills list: a product someone took all the way, code you can read, and a straight answer to what happens when the model is wrong. That last one matters most, because every demo works and the failures only show up in production. I'm based in Bengaluru myself if you want to judge me the same way.",
  },
  {
    q: "What's your tech stack, and can you work with the tools we already use?",
    a: "Probably, yes. Which model or cloud you use is a wiring choice, not a rebuild. My two products run on TypeScript, React, Rust, Express, Postgres and Cloudflare Workers, with OpenAI, Gemini and other models behind them, and my other public code is in Python, FastAPI and Next.js. Day to day I build with Claude Code and OpenAI Codex.",
  },
  {
    q: "How long have you been doing this?",
    a: "I've been building with LLMs since the early ChatGPT days. At DemandNXT I was promoted to AI Engineer and now lead AI engineering across its six B2B brands. The better question is what I can build, and OpenReachOut and Octo are there to answer it.",
  },
  {
    q: "Have you worked with clients?",
    a: "Yes. Alongside DemandNXT I work with clients as a technical partner. Those projects belong to the businesses I built them for, so they aren't shown here; the public work on this site is my own.",
  },
  {
    q: "Where can I see your other projects?",
    a: "On GitHub, at github.com/HarshithNayakaL. This site covers the two products I'm putting my time into, OpenReachOut and Octo, and the agent skills I publish.",
  },
  {
    q: "What is this site built with?",
    a: "This portfolio is a React and TypeScript site built with Vite, prerendered to static HTML and hosted on Vercel. Every page also has a markdown version for AI agents, the same content is served as a read-only JSON API and MCP server, and the source is public on GitHub.",
  },
];
