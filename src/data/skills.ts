/**
 * Agent skills — packaged capability, not application code.
 *
 * A skill is a set of instructions plus its own executable drivers, loaded by
 * a coding agent when the task matches. They sit in their own section rather
 * than among the case studies because they are a different kind of artifact:
 * nothing here is a deployed product, and each one is judged on whether its
 * method is sound rather than on whether it runs.
 *
 * `repo` is deliberately optional and deliberately not filled in with a URL
 * that does not resolve yet. A link that 404s is worse than no link: it
 * claims that something exists elsewhere when it does not.
 */
export type AgentSkill = {
  name: string;
  tagline: string;
  /** Why it exists — the failure mode it was built against. */
  premise: string;
  /** What is in the box, in the author's own terms. */
  contents: string;
  /** The methodological commitment that makes it worth trusting. */
  discipline: string;
  tags: string[];
  repo?: string;
  /** Raw URL of the skill's SKILL.md, the file an agent installs. Listed in
   *  /.well-known/ard.json; set only alongside `repo`. */
  skillFile?: string;
  /** Where the skill is also listed or sold off the site. Linked from the
   *  page, the twin, the API and llms.txt, so the listing and the site point
   *  at each other. */
  listings?: { label: string; href: string }[];
  /** 2-5 requests the skill serves, phrased the way a user asks. Taken from
   *  the triggers in the skill's own SKILL.md description; they are what an
   *  ARD registry builds its search index from. */
  queries?: string[];
};

export const agentSkills: AgentSkill[] = [
  {
    name: "x-algorithm-boost",
    tagline: "Read from the source, not from blog posts about the source",
    premise:
      "Almost every claim circulating about X's ranking is folklore repeated until it sounded official. The algorithm is open source, so the weights, the filter stack and the spam rules can simply be read.",
    contents:
      "Three drivers plus a playbook: one audits an account for its binding constraint, one reproduces a feed on a second account using the real interest thresholds, one scores a single post. Running the post scorer on a zero-follower account is treated as malpractice — the post is not the problem, the closed in-network surface is.",
    discipline:
      "Every weight, threshold and filter is read out of the published Rust and Scala source, down to the credibility model's actual formula. Where the source says nothing, the skill says nothing.",
    tags: ["Open-source ranking", "Retrieval & filters", "Account credibility", "Node, no deps"],
    repo: "https://github.com/HarshithNayakaL/x-algorithm-source",
    skillFile: "https://raw.githubusercontent.com/HarshithNayakaL/x-algorithm-source/main/x-algorithm-boost/SKILL.md",
    queries: ["write an X post that gets more reach", "why did my tweet flop", "audit my X account for growth", "plan a posting cadence for a product launch on X"],
  },
  {
    name: "linkedin-boost",
    tagline: "Separates documented mechanism from folklore, and names which is which",
    premise:
      "LinkedIn is not one algorithm. Feed, follow recommendations, search, recruiter sourcing, applicant ranking and network growth are separately ranked surfaces with different inputs — so advice aimed at the wrong one is confidently useless. \"My posts get no reach\" and \"I get no interviews\" are different systems.",
    contents:
      "Four drivers: one routes a symptom to the surface that actually owns it, then a strategy driver, a profile auditor and a post scorer. Everything traces to LinkedIn Engineering's own published architecture.",
    discipline:
      "A three-tier honesty boundary is enforced throughout: documented, inference from mechanism, or folklore. LinkedIn has never published an objective weight, a link penalty, a hashtag rule or a posting-frequency rule — so when asked for one, the skill says it is not public rather than inventing it.",
    tags: ["Multi-surface ranking", "Honesty boundary", "Profile & post audit", "Node, no deps"],
    repo: "https://github.com/HarshithNayakaL/linkedin-algorithm-source",
    skillFile: "https://raw.githubusercontent.com/HarshithNayakaL/linkedin-algorithm-source/main/SKILL.md",
    queries: ["rewrite my LinkedIn headline so recruiters find me", "why did my LinkedIn post get no reach", "how does the LinkedIn feed algorithm work", "A/B score two drafts of a LinkedIn post"],
  },
  {
    name: "humanizer",
    tagline: "Two different problems wearing the same complaint",
    premise:
      "Text reads as machine-written for two separable reasons. Register is surface — em dashes, uncontracted prose, uniformly mid-length sentences — and a script catches it more reliably than a careful read. Genericness is not surface: writing that commits to nothing and could have been about any company in any industry. Most requests to humanise are really about the second, but people notice the first.",
    contents:
      "A scorer and a fixer for the mechanical layer, safe to run on markdown — headings, tables and fenced code survive intact. It reports what it deliberately would not fix, because a regex attempting those would either mangle meaning or invent facts.",
    discipline:
      "Never invent specifics. The commonest way to raise a genericness score is to add a concrete detail, and the commonest way to ruin a piece is to make one up — so a fabricated statistic is treated as a strictly worse outcome than a bland sentence.",
    tags: ["Register vs genericness", "Markdown-safe", "Scored 0-100", "Python"],
    repo: "https://github.com/HarshithNayakaL/humanizer-claude-skill",
    skillFile: "https://raw.githubusercontent.com/HarshithNayakaL/humanizer-claude-skill/main/humanizer/SKILL.md",
    listings: [{ label: "Content Humanizer on PromptBase", href: "https://promptbase.com/skill/content-humanizer-2" }],
    queries: ["make this sound less like AI", "does this draft read as ChatGPT wrote it", "humanize this blog post without changing its meaning", "score how human this email reads"],
  },
  {
    name: "ui-ux-taste",
    tagline: "Figures out what an app should look like by showing, not asking",
    premise:
      "Most people cannot describe the interface they want. Ask what style they are going for and you get modern, clean, minimal but not boring — adjectives that mean nothing and lead to a generic build. Show them six real interfaces and they will point at one in two seconds.",
    contents:
      "Four stages ending in two concrete deliverables: one opinionated frontend stack and an ASCII wireframe of the key screen at mobile and desktop widths, each block annotated with its role and resize behaviour.",
    discipline:
      "The moodboard stage is never skipped, because recommending a stack from a text description is the exact failure mode the skill exists to prevent. It returns one stack rather than a menu — a menu of five viable frameworks makes you do the work the skill was supposed to save.",
    tags: ["Design direction", "Stack selection", "ASCII wireframes", "Portfolio-aware"],
    repo: "https://github.com/HarshithNayakaL/ui-ux-taste-skill",
    skillFile: "https://raw.githubusercontent.com/HarshithNayakaL/ui-ux-taste-skill/main/ui-ux-taste/SKILL.md",
    queries: ["what should my app's UI look like", "help me pick a design direction for a new website", "which frontend stack should I use for this app", "show me some UI directions to choose from"],
  },
  {
    name: "universal-ui-ux",
    tagline: "Takes an interface from wireframe to built, then proves it on real screen sizes",
    premise:
      "AI-generated interfaces tend to fail in the same ways: they look like every other one, they were designed at a single width and patched afterwards, they use a style the model remembers instead of current practice, and nobody opened them on the device where they break.",
    contents:
      "An eight-stage pipeline: scope, current-year research, structure, ASCII wireframes, design tokens, build, critique and verification.",
    discipline:
      "The last stage measures the rendered page on device profiles instead of judging a screenshot, because the bugs it catches look correct to whoever wrote them.",
    tags: ["Design to build", "Wireframes first", "Responsive checks", "Measured, not eyeballed"],
    repo: "https://github.com/HarshithNayakaL/ui-ux-taste-skill/tree/main/universal-ui-ux",
    skillFile: "https://raw.githubusercontent.com/HarshithNayakaL/ui-ux-taste-skill/main/universal-ui-ux/SKILL.md",
    queries: ["design and build a dashboard for my app", "my page looks fine on desktop but breaks on mobile", "wireframe this app before building it", "make this UI look less generic"],
  },
];
