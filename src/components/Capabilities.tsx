/**
 * What people bring him in for, listed on the homepage under "Work with me",
 * in both markdown twins and in the Service schema. Written as services he
 * offers, never as deliveries for a client. The titles are also the first
 * entries of the Person schema's knowsAbout (index.html), which
 * check-site.mjs requires to be visible on the page.
 */
/** `slug` is the service page (src/data/services.ts) that says it in full. */
export type Capability = { title: string; body: string; slug: string };

export const tiles: Capability[] = [
  {
    title: "In-house products",
    body: "A product your business owns and runs, taken from a blank repo to something your team or your customers use: the model, the backend, the interface and the deploy.",
    slug: "ai-products",
  },
  {
    title: "End-to-end agentic systems",
    body: "Agents that research, decide and act across a whole job, with typed handoffs, independent checks, and spending limits and approvals held in code.",
    slug: "agentic-systems",
  },
  {
    title: "Software factories",
    body: "A production line for software: agents that plan, write, test and review code against your spec, with a person approving what ships.",
    slug: "software-factories",
  },
  {
    title: "Marketing factories",
    body: "The same idea for marketing: agents that research, draft and check campaigns against your facts and your brand, with a person approving what goes out.",
    slug: "marketing-factories",
  },
  {
    title: "Technical partnership",
    body: "You bring the problem and the people who have it. I take the technical side, from scope and architecture to the build and the handover, including when the product is for your own client.",
    slug: "technical-partner",
  },
];
