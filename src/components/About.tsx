import Reveal from "./Reveal";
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
 * Career at DemandNXT, newest first, framed as the promotion it was: the
 * owner reads the two titles as proof of how fast he moved, and a bare
 * "Previous role" read to AI answers as a first job. The earlier title
 * appears only with "promoted from" beside it: stated loosely as
 * "previously ..." in the summary sentence, Google's AI Mode once quoted it
 * as the current role, so scripts/check-site.mjs fails the build otherwise.
 */
export const experience = [
  { title: headlineRole, org: "DemandNXT", when: "Now", note: "Leads AI engineering across the company's six B2B brands." },
  { title: "AI Workflow Engineer", org: "DemandNXT", when: "Promoted from", note: "Promoted from this role to AI Engineer, the role in which he now leads AI engineering across all six brands." },
];

/**
 * When he started, without a year. "Building since 2022" next to a
 * graduation year anywhere else let answer engines do the arithmetic and
 * file him as a fresh graduate; the owner's own framing is that he has been
 * in the AI space since its early stage, which is what this says.
 */
export const aiSince = "Since the early ChatGPT days";

/**
 * Client work, stated without naming anyone: the owner has built AI
 * automations and apps for clients, but those projects are internal to the
 * businesses and he has no consent to show them. Nothing here names a
 * client, a result or a number.
 */
export const clientWork =
  "Alongside DemandNXT he works with clients on AI automations, agents and apps. Those projects belong to the businesses they were built for, so they are not shown here; the public work on this site is his own, built to the same standard.";

export const facts = [
  { k: "Role", v: headlineRole },
  { k: "Company", v: "DemandNXT" },
  { k: "At DemandNXT", v: "Leads AI engineering" },
  { k: "Based in", v: "Bengaluru, India" },
  { k: "Building with LLMs", v: aiSince },
  { k: "Also", v: "AI automations and apps for clients" },
];

/**
 * Who this is, in one liftable statement: name, role, city, what the work is,
 * employer, availability. AI Mode answers a "list of AI engineers in
 * Bangalore" question by fanning it out into ordinary searches and quoting the
 * plain sentence that names a person, a role and a place, so this sentence
 * leads the About and Contact pages, the markdown twins, llms.txt and the
 * Person schema, word for word. Every clause is a fact stated elsewhere on
 * the site; nothing here is new.
 */
export const identitySentence = `${NAME} is an ${headlineRole} in Bengaluru (Bangalore), India. He leads AI engineering at DemandNXT, where he owns AI work across the company's six B2B brands, and works with clients on AI automations, agents and apps. He builds AI products end to end, from agents, RAG pipelines and evaluations to AI workflow automation and the web apps and backends around them, and is available for freelance work.`;

/**
 * The stack, stated once in words. AI Mode fans a question like "AI engineer
 * in Bangalore who knows FastAPI" out into searches such as "Python FastAPI AI
 * engineer Bengaluru", and a passage only answers one if it names the tools;
 * before this they appeared only as chips scattered across case studies.
 * `match` must occur in some case study's `tech` list — build-api.mjs fails
 * the build otherwise — so this cannot name a tool the work does not show.
 */
export const stack: { label: string; match: string }[] = [
  { label: "Python", match: "python" },
  { label: "FastAPI", match: "fastapi" },
  { label: "TypeScript", match: "typescript" },
  { label: "React", match: "react" },
  { label: "Next.js", match: "next.js" },
  { label: "Node.js", match: "node.js" },
  { label: "n8n", match: "n8n" },
  { label: "Google Gemini", match: "gemini" },
  { label: "Groq-hosted open models", match: "groq" },
  { label: "OpenAI", match: "openai" },
  { label: "PostgreSQL with pgvector", match: "pgvector" },
  { label: "SQLite", match: "sqlite" },
  { label: "Redis", match: "redis" },
  { label: "the Model Context Protocol", match: "model context protocol" },
  { label: "Playwright", match: "playwright" },
  { label: "Vitest", match: "vitest" },
];

const pick = (...labels: string[]) => labels.map((l) => stack.find((x) => x.label === l)!.label);
/** The list alone, for places that supply their own lead-in (the twin's facts). */
export const stackList =
  `${pick("Python", "FastAPI").join(" and ")}; ` +
  `${pick("TypeScript", "React", "Next.js").join(", ")} and ${pick("Node.js")[0]}; ` +
  `${pick("n8n")[0]} for workflow automation; ` +
  `${pick("Google Gemini", "Groq-hosted open models").join(", ")} and ${pick("OpenAI")[0]} models; ` +
  `${pick("PostgreSQL with pgvector", "SQLite").join(", ")} and ${pick("Redis")[0]}; ` +
  `${pick("the Model Context Protocol")[0]}; and ${pick("Playwright", "Vitest").join(" and ")} for testing`;

/** Third person and self-contained, like the identity sentence, so the
 *  passage still names who and what when an answer engine lifts it alone. */
export const stackSentence = `Across these projects, ${NAME}'s stack is ${stackList}.`;

/**
 * The positioning, under the name in the hero. The page used to open with
 * only a name, a role and a city, and AI Mode priced the owner from that like
 * any junior applicant until it read Octo's own records. This is the thread
 * through the work that a title can't carry: the model does the work and
 * code decides. Each example is a mechanism stated in that project's case
 * study, and the last line repeats facts the page already states.
 */
export const pitch = {
  lead: "AI systems built to be trusted in",
  serif: "production.",
  how:
    "The model does the work and code decides what ships. OpenReachOut lets Gemini score a lead but applies the thresholds in code, and spends nothing until you confirm the cost. Octo opens every page it cites and marks the claims a source doesn't support. Maestro's verifier always comes from a different model family than its worker. Personal MCP OS never lets an agent approve its own risky action.",
  standing:
    "Leading AI engineering at DemandNXT across six B2B brands, and building AI automations, agents and apps for clients.",
};

/** The status line above the bio, and the one availability claim on the site. */
export const availability = "Available for freelance work";



export default function About() {
  return (
    <section id="about" className="shell scroll-mt-28 py-20 md:py-28">
      <div className="grid gap-10 md:grid-cols-[0.85fr_1.15fr] md:gap-10 lg:gap-16">
        {/* Portrait + facts */}
        <Reveal>
          <div className="flex flex-col items-center md:sticky md:top-28 md:items-start">
            <div className="group glass-card relative aspect-square w-full max-w-xs overflow-hidden rounded-[var(--radius-lg)]">
              <img
                src="/profile.jpg"
                alt="Harshith Nayaka L"
                width={800}
                height={800}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.04]"
              />
              <div
                className="pointer-events-none absolute bottom-3 left-4 text-[max(12px,0.8125rem)] font-semibold text-white"
                style={{ textShadow: "0 1px 6px rgba(0,0,0,0.65)" }}
              >
                Harshith Nayaka L
              </div>
            </div>

            <dl className="glass-card mt-6 max-w-xs rounded-[var(--radius)] px-4">
              {facts.map((f) => (
                <div
                  key={f.k}
                  className="flex items-baseline justify-between gap-4 border-t border-line py-3 first:border-t-0"
                >
                  <dt className="shrink-0 text-[max(12px,0.8125rem)] font-medium text-dim">
                    {f.k}
                  </dt>
                  <dd className="text-right text-sm font-semibold text-ink">
                    {f.v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>

        {/* Bio */}
        <Reveal delay={0.08}>
          <div className="max-w-xl">
            {/* Borderless status line — a live signal, not a badge */}
            <span className="inline-flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
              <span className="text-[0.9375rem] font-semibold tracking-tight text-accent-ink">
                {availability}
              </span>
            </span>

            <h2 className="mt-6 text-[2.6rem] leading-[1.02] tracking-tight md:text-6xl">
              About
            </h2>

            <div className="mt-6 space-y-5 text-base leading-relaxed text-dim md:text-lg">
              {/* The identity sentence, verbatim, as the lead: the line an
                  answer engine can quote as a statement about a named person,
                  and the text the Person schema's description matches. The
                  first-person voice picks up after it. */}
              <p className="text-ink">{identitySentence}</p>
              <p>
                At DemandNXT I lead AI engineering: AI work across the
                company's six B2B brands runs through me, from the agents and
                pipelines to how they ship. I'm also leading the migration of
                DemandNXT's own website off legacy WordPress onto a codebase
                built with Astro.
              </p>
              <p>
                In practice that means the model, the backend, and the
                interface around it. My public work includes Octo, a
                multi-agent research workspace on the OpenAI Agents API,
                and Maestro, a multi-model LLM orchestration engine — both
                live and open-source.
              </p>
              <p>{stackSentence}</p>
              <p>
                I've been building with LLMs since the early ChatGPT days, and was
                promoted from AI Workflow Engineer to AI Engineer at DemandNXT,
                where I now lead AI engineering.
              </p>
              <p>
                What I care about is the unglamorous part: making AI systems
                behave the same way on the hundredth run as the first. That gap,
                between a demo and something a business can lean on, is most of
                the job, and it's the part I'm good at.
              </p>
            </div>

            {/* Experience: current role first, the earlier one labelled as
                past. See `experience` above for why it lives only here. */}
            <div className="mt-10 border-t border-line pt-6">
              <h3 className="font-sans text-[max(12px,0.8125rem)] font-semibold text-dim">
                Experience
              </h3>
              <ol className="mt-3 space-y-3">
                {experience.map((e) => (
                  <li key={e.title} className="text-base leading-relaxed text-dim">
                    <span className="font-semibold text-ink">{e.title}</span>, {e.org}{" "}
                    <span className="text-[max(12px,0.8125rem)] font-semibold text-accent-ink">· {e.when}</span>
                    <br />
                    {e.note}
                  </li>
                ))}
              </ol>
            </div>

          </div>
        </Reveal>
      </div>
    </section>
  );
}
