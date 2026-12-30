/**
 * How the work is done, step by step, each step proved by a mechanism a case
 * study already states. Shown on the homepage ("How I build"), the About page
 * and both markdown twins, so a reader or an answer engine gets the method,
 * not just the list of products.
 *
 * Every sentence here must trace to the linked case study. Nothing is a
 * promise about future work.
 */
export type ApproachStep = {
  title: string;
  body: string;
  /** Case studies the step's examples come from, in the order they appear. */
  from: string[];
};

export const approachLead =
  "I start from what costs the most when an AI system is wrong, and build so that the model does the work and code makes the call. The steps are the same whether the product is mine or yours.";

export const approach: ApproachStep[] = [
  {
    title: "Start from the expensive mistake",
    body: "Before choosing a model, I find what hurts most when the system is wrong and design around it. In OpenReachOut that is paying for a lookup nobody wanted or sending an email nobody read, so paid work runs under a ceiling you set and sending starts with your yes. In Octo it is a confident claim with no source behind it, so every cited page gets opened.",
    from: ["openreachout", "octo"],
  },
  {
    title: "Let the model do the work and code make the call",
    body: "Limits, checks and permissions live in code, where a confident answer can't talk its way past them. When OpenReachOut's AI finds a name on a web page, code checks that the name is really there. When Octo writes a claim, code opens the source and marks the claim supported, partly supported or not found.",
    from: ["openreachout", "octo"],
  },
  {
    title: "Keep a person on the decisions that matter",
    body: "Agents can prepare anything, but spending and sending wait for a person. OpenReachOut's agents put up a card with the price and stop. Octo's voice assistant can fill in a research brief and never start it.",
    from: ["openreachout", "octo"],
  },
  {
    title: "Make failures safe to repeat",
    body: "Anything billed has to survive a lost response. Octo looks for the session it may already have started before it creates another. OpenReachOut resumes a job with what it already paid for, and never resends an email whose outcome it doesn't know.",
    from: ["octo", "openreachout"],
  },
  {
    title: "Ship the whole product",
    body: "The model is the smallest part. Both products are solo builds that include the agents, the backend, the interface and the tests, because a system people rely on needs all of it.",
    from: ["openreachout", "octo"],
  },
];
