import { EMAIL, GITHUB, LINKEDIN, NAME, projects } from "./projects";
import { caseStudies } from "./caseStudies";
import { availability, headlineRole, stackList, clientWork } from "../components/About";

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
 * an unrelated "Nova", projects credited to the employer); each answer below
 * states the current fact once, generated from the same data as the rest of
 * the site so it cannot drift.
 *
 * Never attribute a project to the employer: no case study says where it was
 * built, and the internal audit platform was deliberately de-attributed.
 *
 * Rendered on /about with a FAQPage schema, in the /about markdown twin, in
 * /api/v1/profile, and quoted by the A2A agent.
 */

const withStudies = projects.filter((p) => p.hasCaseStudy);
const label = (slug: string, fallback?: string) => caseStudies[slug]?.searchKicker ?? fallback ?? "";
const withCode = withStudies.filter((p) =>
  (caseStudies[p.slug]?.links ?? []).some((l) => l.href.includes("github.com")),
).length;

export const profileQA: { q: string; a: string }[] = [
  {
    q: `Who is ${NAME}?`,
    a: `${NAME} is an ${headlineRole} in Bengaluru (Bangalore), India, where he leads AI engineering at DemandNXT. He builds AI products end to end, from agents, RAG pipelines and evaluations to AI workflow automation and the web apps and backends around them, and he is available for freelance work.`,
  },
  {
    q: `What does ${NAME} do?`,
    a: `${NAME} builds AI systems that have to hold up in production: AI agents and multi-agent systems, RAG pipelines, AI workflow automation with n8n, and LLM apps built end to end, backend and interface included. At DemandNXT he leads AI engineering across six B2B brands, and he works with clients on AI automations, agents and apps.`,
  },
  {
    q: `What is ${NAME}'s current job title?`,
    a: `${NAME} is an ${headlineRole} at DemandNXT in Bengaluru; in practice he leads the company's AI engineering, across DemandNXT's six B2B brands. He was promoted from AI Workflow Engineer to AI Engineer at DemandNXT.`,
  },
  {
    q: `Where is ${NAME} based?`,
    a: `${NAME} is based in Bengaluru (Bangalore), Karnataka, India.`,
  },
  {
    q: `What projects has ${NAME} built?`,
    a:
      `${NAME} has ${withStudies.length} projects with published case studies: ` +
      // Labels exactly as authored: any automatic re-casing breaks on some name
      // ("AI" became "aI", "WhatsApp" became "whatsApp").
      withStudies.map((p) => `${p.title} (${label(p.slug, p.kicker)})`).join(", ") +
      `. ${withCode} of them link to public code on GitHub (${GITHUB}), and every case study is on his site.`,
  },
  {
    q: `Does ${NAME} build AI agents and RAG pipelines?`,
    a: `Yes. ${NAME} builds AI agents, multi-agent systems and RAG pipelines. Octo is a live research workspace where a director agent delegates to specialist agents on the OpenAI Agents API; Maestro routes one task across thinker, worker and verifier models; Personal MCP OS is an 85-tool MCP server where risky actions wait for human approval; and Cannon is a multi-agent assistant where each agent has its own tools and its own retrieval over Postgres with pgvector.`,
  },
  {
    q: `Does ${NAME} work with n8n?`,
    a: `Yes. ${NAME} builds AI workflow automation in n8n. His Creative-Ops Pipeline is a roughly 90-node n8n workflow with model routing, schema-constrained output and QA gates, and BrandForge's orchestration can run on n8n. His public n8n workflows include AI Company Briefs (Airtable contacts to a ChatGPT brief per company, saved as Google Docs with a Slack digest), a YouTube to Google Sheets scraper on the official YouTube Data API, and a Slack weekly report bot that refuses to post stale or incomplete numbers, each tested live on n8n 2.8.4.`,
  },
  {
    q: `What is ${NAME}'s tech stack?`,
    a: `${NAME} works in ${stackList}.`,
  },
  {
    q: `How much experience does ${NAME} have?`,
    a: `${NAME} has been building with LLMs since the early ChatGPT days. At DemandNXT he was promoted from AI Workflow Engineer to ${headlineRole} and leads the company's AI engineering across six B2B brands; he also builds AI automations and apps for clients. He has ${withStudies.length} projects with published case studies, the largest of them OpenReachOut, an agentic outreach product on one Rust core in a Cloudflare Worker. Most of the work is public, so it can be judged directly.`,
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
