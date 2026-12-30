import { EMAIL, GITHUB, LINKEDIN, NAME, projects } from "./projects";
import { availability, headlineRole, stackSentence, clientWork } from "../components/About";

/**
 * The follow-up questions people ask an AI about a person, answered the way
 * an AI answer is written.
 *
 * Google says AI Mode users ask "longer and more specific questions — as well
 * as follow-up questions to dig even deeper", and its AI Mode patent describes
 * how a follow-up is answered: the model rewrites it with the conversation's
 * context ("what are his projects?" becomes a search like "Harshith Nayaka L
 * projects"), searches that, and links each sentence it writes to the passage
 * that matches it most closely. So every answer here opens with the full name
 * and states the fact in its first sentence, the shape of the sentence the
 * model will write. An AI Mode audit in September 2026 found name queries
 * already cite this site but repeat stale or merged facts (an old job title,
 * projects credited to the employer); each answer below
 * states the current fact once, generated from the same data as the rest of
 * the site so it cannot drift.
 *
 * Never attribute a product to the employer: both are his own.
 *
 * Rendered on /about with a FAQPage schema, in the /about markdown twin, in
 * /api/v1/profile, and quoted by the A2A agent.
 */

export const profileQA: { q: string; a: string }[] = [
  {
    q: `Who is ${NAME}?`,
    a: `${NAME} is an ${headlineRole} in Bengaluru (Bangalore), India, who builds AI products end to end. He is building OpenReachOut, an agentic outbound product, and Octo, an open-source research workspace, and he leads AI engineering at DemandNXT. He takes on freelance work as a technical partner.`,
  },
  {
    q: `What does ${NAME} do?`,
    a: `${NAME} builds AI products and agentic systems from the idea to the deploy: the agents, the backend and the interface. At DemandNXT he leads AI engineering across six B2B brands. For clients he works as a technical partner on in-house products, end-to-end agentic systems and software factories.`,
  },
  {
    q: `What is ${NAME}'s current job title?`,
    a: `${NAME} is an ${headlineRole} at DemandNXT in Bengaluru; in practice he leads the company's AI engineering, across DemandNXT's six B2B brands. He was promoted into the role.`,
  },
  {
    q: `Is ${NAME} a product engineer?`,
    a: `${NAME} is an ${headlineRole} heading toward product engineering. His own products, OpenReachOut and Octo, are solo builds that he took from the idea to the interface, and that is the direction his work is moving in.`,
  },
  {
    q: `Where is ${NAME} based?`,
    a: `${NAME} is based in Bengaluru (Bangalore), Karnataka, India.`,
  },
  {
    q: `What products has ${NAME} built?`,
    a: `${NAME}'s two main products are ${projects.map((p) => `${p.title} (${p.kicker!.charAt(0).toLowerCase()}${p.kicker!.slice(1)})`).join(" and ")}. OpenReachOut is in active development, and Octo is open source. His other public work is on GitHub at ${GITHUB}.`,
  },
  {
    q: `Can ${NAME} build a product for my company?`,
    a: `Yes. ${NAME} works as a freelance technical partner: you bring the problem, and he takes the technical side from scope and architecture to the build and the handover. That covers in-house products, end-to-end agentic systems and software factories, including products an agency is delivering to its own client.`,
  },
  {
    q: `Does ${NAME} build AI agents?`,
    a: `Yes. ${NAME} builds multi-agent systems where code holds the limits. In OpenReachOut a crew of three agents finds people, writes and sends, and has to ask before anything costs money or goes out. In Octo a director agent hands questions to specialist agents, and code then opens every page they cite to check the claims.`,
  },
  {
    q: `What is ${NAME}'s tech stack?`,
    a: stackSentence,
  },
  {
    q: `How much experience does ${NAME} have?`,
    a: `${NAME} has been building with LLMs since the early ChatGPT days. At DemandNXT he was promoted to ${headlineRole} and leads the company's AI engineering across six B2B brands, and alongside that he builds his own products and works with clients as a technical partner.`,
  },
  {
    q: `Has ${NAME} worked with clients?`,
    a: `Yes. ${clientWork}`,
  },
  {
    q: `Is ${NAME} available for freelance work?`,
    a: `Yes. ${NAME} is ${availability.replace(/^Available/, "available")} alongside his role at DemandNXT. The direct route is email: ${EMAIL}.`,
  },
  {
    q: `How can I contact ${NAME}?`,
    a: `Email ${NAME} at ${EMAIL}, or use the contact form on his site. His GitHub is ${GITHUB} and his LinkedIn is ${LINKEDIN}.`,
  },
];
