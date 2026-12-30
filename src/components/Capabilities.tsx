/**
 * What people bring him in for, listed on the homepage under "Work with me",
 * in both markdown twins and in the Service schema. Written as services he
 * offers, never as deliveries for a client. The titles are also the first
 * entries of the Person schema's knowsAbout (index.html), which
 * check-site.mjs requires to be visible on the page.
 */
export type Capability = { title: string; body: string };

export const tiles: Capability[] = [
  {
    title: "In-house products",
    body: "A product your business owns and runs, taken from a blank repo to something your team or your customers use: the model, the backend, the interface and the deploy.",
  },
  {
    title: "End-to-end agentic systems",
    body: "Agents that research, decide and act across a whole job, with typed handoffs, independent checks, and spending limits and approvals held in code.",
  },
  {
    title: "Software factories",
    body: "A production line for software: agents that plan, write, test and review code against your spec, with a person approving what ships.",
  },
  {
    title: "Technical partnership",
    body: "You bring the problem and the people who have it. I take the technical side, from scope and architecture to the build and the handover, including when the product is for your own client.",
  },
];
