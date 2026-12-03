/**
 * How the work is done, step by step, each step proved by a mechanism a case
 * study already states. Shown on the homepage ("How I build"), the About page
 * and both markdown twins, so a reader or an answer engine gets the method,
 * not just the list of projects: a title and a start date said "junior" to
 * Google's AI Mode until it read how the systems were built.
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
  "I start from what costs the most when an AI system is wrong, and build so that the model does the work and code makes the call. The steps are the same whether it is a product from a blank repo, an agent workflow or a migration.";

export const approach: ApproachStep[] = [
  {
    title: "Start from the expensive mistake",
    body: "Before choosing a model, find what hurts most when the system is wrong and design around it. In OpenReachOut it is paying for a lookup nobody wanted, so every paid step is its own confirmed job under a spending ceiling. In Personal MCP OS it is an agent acting on its own authority, so a risky action waits for a one-use human approval bound to its exact arguments.",
    from: ["openreachout", "personal-os-mcp"],
  },
  {
    title: "Let the model do the work and code make the call",
    body: "Model output comes back typed, and the decision that follows it is code. SPECTRA's model emits observations against a schema and a separate deterministic engine computes every score. OpenReachOut's Gemini Decision 1 returns a probability, a fit score and a confidence, and the app applies the thresholds.",
    from: ["spectra", "openreachout"],
  },
  {
    title: "Judge with a different model, or with no model at all",
    body: "Where a judgement needs an LLM as a judge, the judge is never the worker grading itself: Maestro's verifier always comes from a different model family, because LLM judges rate their own kind higher, and a failed check gets exactly one bounded retry. Where a rule can decide, a rule decides: BrandForge's multimodal QA scores each image, but a failed invariant forces a repair however good the score, and one the judge didn't report counts as failed. Octo checks a citation by opening the page, not by asking a model whether it looks right.",
    from: ["maestro", "brandforge", "octo"],
  },
  {
    title: "Make retries and failures safe to repeat",
    body: "Anything billed must survive a lost response. Octo's database lease lets exactly one serverless instance advance a run, and a test that breaks the lease fails. OpenReachOut resumes interrupted work with the same idempotency keys, so nothing is charged twice, and never retries an uncertain model call on its own.",
    from: ["octo", "openreachout"],
  },
  {
    title: "Test the real code path, with no keys",
    body: "Cannon passes 91 unit tests and 13 end-to-end specs, run on desktop and mobile, against a production build with zero provider keys. OpenReachOut tests every paid provider through its real HTTP client against local fixtures. Octo runs 140 backend tests and a Playwright suite across desktop and mobile.",
    from: ["cannon", "openreachout", "octo"],
  },
  {
    title: "Ship it, and say what isn't verified",
    body: "Each case study ends with its honest scope: what ran live, what ran only against fixtures, and what nobody has tried yet. OpenReachOut has made no paid provider call so far, and its page says so.",
    from: ["openreachout"],
  },
];
