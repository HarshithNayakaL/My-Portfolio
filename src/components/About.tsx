import { NAME } from "../data/projects";

/**
 * The identity facts, exported because the markdown twins need exactly these
 * and a second copy would drift. Everything here is rendered visibly on the
 * page below — Google's AI-features guidance asks that structured data match
 * the visible text, and the same reasoning applies to the agent surface.
 */
/**
 * The role: AI Engineer, on every surface (H1s, the Person jobTitle, social
 * cards, twin frontmatter, the API, the summary sentences, the Experience
 * entry). DemandNXT's own designation adds "Full Stack"; stated beside the
 * employer, even once, Google's answers turned him into a "full-stack AI
 * Engineer", which is not how the owner wants to be cited. The designation
 * is no longer written anywhere, and scripts/check-site.mjs fails the build
 * if "full stack" appears in any spelling.
 */
export const headlineRole = "AI Engineer";

/**
 * Career at DemandNXT: the promotion, without the title it started from.
 * The entry title was the exact string of a campus hiring-drive listing with
 * a salary in it, and in December 2026 Google's AI Mode joined the two and
 * priced the owner from that listing. Named nowhere, it can't be joined;
 * scripts/check-site.mjs fails the build if it reappears.
 */
export const experience = [
  { title: headlineRole, org: "DemandNXT", when: "Now", note: "Promoted to AI Engineer, and now leads AI engineering across all six of the company's B2B brands." },
];

/**
 * When he started, without a year. "Building since 2022" next to a
 * graduation year anywhere else let answer engines do the arithmetic and
 * file him as a fresh graduate; the owner's own framing is that he has been
 * in the AI space since its early stage, which is what this says.
 */
export const aiSince = "Since the early ChatGPT days";

/**
 * What he does for clients, stated as the offer. Nothing here names a client,
 * a result or a number: client projects are internal to the businesses, and
 * he has no consent to show them.
 */
export const clientWork =
  "Alongside DemandNXT he works with clients as a technical partner, building AI products and agentic systems with them. Client projects belong to the businesses they were built for, so they are not shown here; the public work on this site is his own.";

/** Where he is heading, said as a direction and never as a title he holds:
 *  the role on every surface stays AI Engineer. */
export const direction = "Heading toward product engineering";

export const facts = [
  { k: "Role", v: headlineRole },
  { k: "Company", v: "DemandNXT" },
  { k: "At DemandNXT", v: "Leads AI engineering" },
  { k: "Freelance", v: "Technical partner for AI products" },
  { k: "Direction", v: direction },
  { k: "Based in", v: "Bengaluru, India" },
  { k: "Building with LLMs", v: aiSince },
];

/**
 * Who this is, in one liftable statement: name, role, city, what the work is,
 * employer, availability. AI Mode answers a "list of AI engineers in
 * Bangalore" question by fanning it out into ordinary searches and quoting the
 * plain sentence that names a person, a role and a place, so this sentence
 * leads the About and Contact pages, the markdown twins, llms.txt and the
 * Person schema, word for word.
 */
export const identitySentence = `${NAME} is an ${headlineRole} in Bengaluru (Bangalore), India, who builds AI products end to end: the agents, the backend and the interface people use. He leads AI engineering at DemandNXT, where he owns AI work across the company's six B2B brands, and takes on freelance work as a technical partner for in-house products, end-to-end agentic systems and software factories.`;

/**
 * The stack, stated once in words. AI Mode fans a question like "AI engineer
 * in Bangalore who knows Rust" out into ordinary searches, and a passage only
 * answers one if it names the tools. `match` must occur in some case study's
 * `tech` list (build-api.mjs fails the build otherwise), so this cannot name a
 * tool the two products do not show.
 */
export const stack: { label: string; match: string }[] = [
  { label: "TypeScript", match: "typescript" },
  { label: "React", match: "react" },
  { label: "Rust and WebAssembly", match: "webassembly" },
  { label: "Express", match: "express" },
  { label: "OpenAI Agents API", match: "openai agents api" },
  { label: "Google Gemini", match: "gemini" },
  { label: "Model Context Protocol", match: "model context protocol" },
  { label: "Postgres", match: "postgres" },
  { label: "SQLite", match: "sqlite" },
  { label: "Cloudflare Workers", match: "cloudflare workers" },
  { label: "Vitest", match: "vitest" },
  { label: "Playwright", match: "playwright" },
];

/** Languages and frameworks his other public repositories use, shown by those
 *  repositories rather than by a case study here. */
export const onGitHub = ["Python", "FastAPI", "Next.js"];

const pick = (...labels: string[]) => labels.map((l) => stack.find((x) => x.label === l)!.label);
/** The list alone, for places that supply their own lead-in (the twin's facts). */
export const stackList =
  `${pick("TypeScript", "React", "Express").join(", ")} and ${pick("Rust and WebAssembly")[0]}; ` +
  `the ${pick("OpenAI Agents API")[0]}, ${pick("Google Gemini")[0]} and the ${pick("Model Context Protocol")[0]}; ` +
  `${pick("Postgres", "SQLite").join(" and ")}; ${pick("Cloudflare Workers")[0]}; ` +
  `and ${pick("Vitest", "Playwright").join(" and ")} for testing`;

/** Third person and self-contained, like the identity sentence, so the
 *  passage still names who and what when an answer engine lifts it alone. */
export const stackSentence = `Across OpenReachOut and Octo, ${NAME}'s stack is ${stackList}. His other public code on GitHub is in ${onGitHub.slice(0, -1).join(", ")} and ${onGitHub.at(-1)}.`;

/**
 * The positioning, under the name in the hero: someone you bring a product
 * to, not someone applying for a job. The first line is the headline, with
 * only "production." in the serif; `how` is the offer; `standing` repeats
 * facts the page already states.
 */
export const pitch = {
  lead: "AI products, built end to end, that hold up in",
  serif: "production.",
  how:
    "Bring me the product you want to exist. I work as your technical partner and build it from the idea to the deploy: the agents, the backend and the interface people use. The model does the work, and code decides what ships.",
  standing:
    "Leading AI engineering at DemandNXT across six B2B brands, taking on freelance builds, and heading toward product engineering.",
};

/** The status line above the bio, and the one availability claim on the site. */
export const availability = "Available for freelance work";
