export type Project = {
  slug: string;
  title: string;
  outcome: string; // one-line, outcome-framed (not a feature list)
  tags: string[];
  links: { label: string; href: string }[];
  hasCaseStudy: boolean;
  status?: "in-progress";
  kicker?: string; // small context line
};

export const GITHUB = "https://github.com/HarshithNayakaL";
/** This site's own repository: AGENTS.md and the Agent Plugins manifest live there. */
export const SITE_REPO = `${GITHUB}/My-Portfolio`;
export const LINKEDIN =
  "https://www.linkedin.com/in/harshithnayakal";
export const EMAIL = "harshith28124@gmail.com";
export const NAME = "Harshith Nayaka L";
/** Submissions go through Web3Forms when a key is set; otherwise the form
 *  falls back to a prefilled mailto. Set VITE_WEB3FORMS_KEY in the env. */
export const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as
  | string
  | undefined;

/** The two products the site leads with, in the order every surface lists
 *  them. The portfolio narrowed to these in December 2026: everything else is
 *  one link to GitHub (`GITHUB`), never named here. OpenReachOut's repository
 *  is private and Octo's hosted workspace shows its saved runs to anyone, so
 *  neither gets a link that a visitor can't use or shouldn't see. */
export const projects: Project[] = [
  {
    slug: "openreachout",
    title: "OpenReachOut",
    kicker: "Agentic outbound, end to end",
    outcome:
      "Describe who you want to reach in plain words. Agents research the web for people who fit, check their contact details, draft a personal first email to each one, and send from your own Gmail once you confirm.",
    tags: ["Agent crew", "Web research", "Rust + WebAssembly", "Cloudflare Workers"],
    links: [],
    hasCaseStudy: true,
    status: "in-progress",
  },
  {
    slug: "octo",
    title: "Octo",
    kicker: "Research workspace that checks its own citations",
    outcome:
      "Give it a question and it plans the work, sends agents to the web and comes back with a cited report. Then code, not the model, opens every cited page and marks each claim as supported, partly supported or not found.",
    tags: ["Multi-agent", "Cited research", "Voice AI", "TypeScript"],
    links: [{ label: "GitHub", href: "https://github.com/HarshithNayakaL/octo" }],
    hasCaseStudy: true,
  },
];

export const getProject = (slug: string) =>
  projects.find((p) => p.slug === slug);
