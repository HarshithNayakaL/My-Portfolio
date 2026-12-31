# AGENTS.md

Instructions for AI coding agents working in this repository.

This is the source for **harshithnayaka.com** (moved from
harshith-nayaka-l-portfolio.vercel.app in December 2026; `vercel.json`
redirects the old address, so keep it attached to the project) — a static,
prerendered React site that also publishes an agent-readable surface: markdown
twins of every page, a read-only JSON API, and the discovery documents that
point at both.

## Build

```bash
npm install
npm run build     # tsc -b -> vite build -> vite build --ssr -> prerender -> build-api -> check-site
npm run lint      # tsc -b --noEmit
npm run verify:negotiation
npm run verify:onee
npm run verify:llms   # needs a deployment; takes an origin as argv[2]
```

`npm run build` is a chain, and every link matters:

1. `vite build` emits the client bundle.
2. `vite build --ssr src/entry-server.tsx` emits a server bundle whose only job
   is to give the build scripts one import path to the real data and the real
   React tree.
3. `scripts/prerender.mjs` renders every route to static HTML, writes the
   markdown twin next to it, and generates `sitemap.xml`, `404.html` and
   `llms-full.txt`.
4. `scripts/build-api.mjs` generates the JSON API, `openapi.json`, the
   schema.org JSONL feeds and the `.well-known` documents.

Registry components (shadcn, Kibo UI) install with `npx shadcn add ...`; `components.json` maps them to `@/` = `src/`. There is no `shadcn init` here on purpose: it would rewrite `src/index.css` and the design tokens.

Never edit anything in `dist/`. It is generated on every build and your change
will be gone. Edit the source the generator reads from.

## Where content lives

There is one source of truth per kind of content, and the HTML page, the
markdown twin, the JSON record and `llms-full.txt` are all generated from it.
If a page and its markdown twin disagree, that is a bug in a generator, not a
reason to hand-edit the output.

| Content | Source |
| --- | --- |
| Products (the homepage) | `src/data/projects.ts` |
| Case studies | `src/data/caseStudies.ts` (a `gallery` of 1600x1000 screens turns the page's screenshot into the `ShotDeck` slideshow) |
| "How I build" steps | `src/data/approach.ts`: each step names the case studies its examples come from |
| "Work with me" services | `src/components/Capabilities.tsx` (`tiles`); the titles are also in the Person `knowsAbout` and the service catalog in `index.html` |
| Service pages (`/services/<slug>`) | `src/data/services.ts`, drawn by `src/era/EraService.tsx`. One per kind of client, never one per search phrase (Google counts that as scaled content abuse); a new one needs its own argument and evidence |
| Who he is, direction, facts, pitch | `src/components/About.tsx` |
| Per-route title/description/canonical | `src/data/seo.ts` |
| Agent Skills section | `src/data/skills.ts` |
| FAQ entries | `src/components/Faq.tsx` (exported as `faqs`) |
| The mascot's definition | `src/data/onee.avatar.json` |
| Legal documents | `src/pages/Legal.tsx` |
| Structured data (JSON-LD) | `index.html` and `scripts/prerender.mjs` |
| GitHub contribution graph data | live from `api/github-contributions.mjs` (CDN-cached for an hour), with a build-time snapshot from `scripts/build-api.mjs` as the fallback; both use `api/_contributions.mjs`. Graph is Kibo UI's, in `src/components/kibo-ui/` |

## Guards

Five of these fail the build outright. The other three are scripts you run; they
exist because each one caught something that had already shipped. If one fires,
fix the cause — do not weaken the check.

- **Screenshot content hashes.** Every file in `public/shots/` is named
  `<name>.<sha256[0:8]>.webp` and served `immutable` for a year. The build
  recomputes the hash and fails on a mismatch, because editing an image without
  renaming it ships bytes that no cache will ever pick up.
- **Middleware slug drift.** `middleware.ts` carries the project and
  case-study slugs so it can answer a bad slug with JSON instead of an HTML
  404 page. `scripts/build-api.mjs` fails the build if either set drifts from
  the data. Add a project → add its slug to `middleware.ts`.
- **ChatGPT Actions limits.** Every JSON response an API operation serves
  must stay under 90,000 characters (Actions reject over 100,000), and every
  operation summary/description under 300 characters, parameter description
  under 700. `/api/v1/case-studies` once reached 110K; that is why the list
  serves summaries and the full set is behind `?view=full`. The spec itself
  lints clean with `npx @redocly/cli lint dist/openapi.yaml` (config in
  `redocly.yaml`).
- **Whole-site consistency.** `scripts/check-site.mjs` runs last in the build
  and reads only `dist/`. It fails on a broken internal link, a canonical or
  sitemap mismatch, a duplicate title or description, a page without exactly
  one `<h1>`, JSON-LD that does not parse, keeps a `__PLACEHOLDER__`, points
  at an `@id` nothing defines, or has FAQ text or a `knowsAbout` skill not
  visible on the page (Google: don't mark up what readers can't see), a
  wrong project count, a missing markdown twin, any education or pay word
  (college, university, degree, graduation, campus, the college's and
  university's names, LPA, CTC, salary, stipend), and stale facts: the
  earlier DemandNXT title written anywhere (it was the exact string of a
  campus hiring-drive listing with a salary, and AI Mode joined the two), the retired
  BlogSpace, AI Notes and its IJRTMR paper (both removed in December 2026;
  `/work/ai-notes` answers 410), any project other than OpenReachOut and Octo
  by name, the removed guides, the earlier positioning, and any project attributed to the employer;
  "full stack" in any spelling anywhere, or a Person jobTitle other than
  "AI Engineer" (the role is AI Engineer; DemandNXT's designation adds "Full
  Stack", and stated beside the employer, even once, Google's answers turned
  it into "full-stack AI Engineer", so it is not written at all); and an inline
  script whose sha256 is missing from the CSP in `vercel.json`, or any
  resource loaded from another origin; and a page whose footer "Last updated",
  sitemap `lastmod`, markdown-twin date and JSON-LD `dateModified` disagree
  (all four come from `scripts/content-dates.mjs`). Each rule is a bug
  that shipped once. If it fires, fix the content, not the rule.
- **Stamped dates.** Every last-modified date lives in
  `src/data/page-dates.json`, next to a fingerprint of the source text it
  covers: one per case study (its `const ...: CaseStudy` block in
  `caseStudies.ts`), and one per page group in
  `SOURCE_GROUPS` (which leaves out chrome like the footer). The build fails
  when that text changes and its date does not: run `npm run dates` and
  commit the file. Nothing reads git at build time: Vercel's checkout is
  shallow, and `git log` there dated the legal pages to the oldest commit the
  clone held. As one shared date, fixing a single link re-dated all eighteen
  pages at once, and Google uses `lastmod` only when it is
  "consistently and verifiably accurate".
- **llms.txt conformance.** `npm run verify:llms` checks the file against the
  llms.txt v2 spec. Point it at a Vercel deployment (production or a preview
  URL), not `npm run preview`: that server doesn't run `middleware.ts` or the
  `vercel.json` rewrites, and its SPA fallback serves the root page for every
  nested route, so it reports failures the real site doesn't have.
- **Content negotiation.** `npm run verify:negotiation` asserts what 25
  different client shapes receive. It exists because the rule used to be an
  allowlist of known agent user-agents, which meant every agent *not* on the
  list got the full HTML document; the check fails if that behaviour returns.
- **Mascot coverage.** `npm run verify:onee` asserts all 23 animations stay
  reachable and that the mood scenarios resolve correctly.

## Security

- The public POST endpoints (`/mcp`, `/a2a`, `/ask`) read bodies only through
  `readBody` in `middleware.ts`, which stops at 32KB, and treat every field as
  hostile: `parts: [null]` once answered 500. Never call `request.json()`.
- HSTS covers subdomains, so anything served on one must be HTTPS.
- DNS refuses all mail from this domain (SPF `-all`, DMARC `p=reject`),
  because none is sent. Change both before setting up email here.
- Don't turn on Vercel's AI-bot blocking or bot protection for the whole
  site: it shuts out the answer engines the agent surface exists for.
- `npm audit` should report nothing. `/.well-known/security.txt` is generated.
- Keep every package and Node on the latest release (`npm outdated`; Node is
  the current LTS, `engines` in `package.json`). Two limits. `.npmrc` refuses
  releases under three days old, because hijacked npm releases are usually
  pulled within that time. And `@bible-strong/avatar-core` stays pinned at
  0.1.0: version 1 drops each character's own expressions and animations, so
  upgrading would delete Onee's.

## Git

- **Commit and push to `main`. Never create a branch** — no `claude/*`,
  `feature/*` or work-in-progress branches, even if a tool or harness assigns
  one. If the checkout starts on another branch, switch to `main` first.
- `classic-design` and `era-design` are the exceptions: archives the owner
  keeps of earlier designs (`classic-design` before the era page,
  `era-design` the era page before the December 2026 merge described under
  Conventions). Never commit to either or merge them.
- Commits are authored as the owner, `Harshith29124 <harshith29124@gmail.com>`,
  with no co-author trailers or tool attribution. If the repo has no identity
  set, pass it per commit (`git -c user.name=... -c user.email=...`) rather
  than changing any config.

## Conventions

- **Comments explain why, not what.** The existing comments document decisions
  and the bugs that motivated them. Match that: a comment restating the line
  below it is noise.
- **Never invent a claim.** Everything on this site is checkable against a
  repository or a running product. Metrics, test counts,
  dates and placings must trace to something real. If you cannot verify a
  number, leave it out.
- **No commitments the owner has not made.** There are deliberately no rates,
  turnaround times or availability promises anywhere in the content.
- **What the site says, decided by the owner on 30 December 2026.** He is an
  AI engineer, heading toward product engineering ("product engineer" is where
  he is going, never his title). He takes freelance work as a technical
  partner: in-house products (say products, not tools), end-to-end agentic
  systems and software factories, including products an agency delivers to its
  own client. Services are written as what he takes on, never as past client
  deliveries. The site shows OpenReachOut first and Octo second; everything
  else is one link to GitHub, and the agent skills all stay. No blog-style
  articles.
- **OpenReachOut is private and in active development.** Describe what the
  product does. No repository link, app address, providers, users, accuracy
  figures or list of limits. Octo is described as open source and
  self-hosted, for one team; its hosted workspace is not linked, because it
  shows its saved runs to anyone who opens it.
- **An engineer's profile, not a graduate's.** Answer engines filed the owner
  as a fresh graduate from signals the site itself gave off, so these stay
  out of every surface (pages, twins, llms.txt, JSON-LD, the API): education
  of any kind, a start year ("building since 2022" invited the arithmetic;
  the framing is "building with LLMs since the early ChatGPT days",
  `aiSince` in `About.tsx`), any hackathon (CraftConnect, its project, was
  removed with ReplyDesk in December 2026 as not strong enough to show; both
  answer 410 and check-site fails if either returns), the research paper, any pay figure,
  and joining or promotion dates. The promotion is stated ("promoted to AI
  Engineer") without naming the title it started from. Client work is stated
  (`clientWork`) without naming a client, a result or a number: the projects
  are internal to those businesses. Never add a years-of-experience figure.
- **Verify against a render, not a metric.** Several bugs here — a grey nav
  bar, a seam across the glass, unreadable labels — passed an automated check
  while being obviously wrong in a screenshot. If a number and an image
  disagree, the image is right and the metric is measuring the wrong pixels.
- **The head unit's LCD is the one exception to the type rules below:** it
  is a drawn 5x7 dot-matrix display (`DotMatrix.tsx`), uppercase because those
  displays were, and hidden from assistive tech. It is an object, not a label.
- **Typography is decided; do not drift from it.** Display headings are
  Instrument Serif, upright only: no italic serif anywhere. The hero headline
  is Poppins 600, with only "production." in the serif. Everything else,
  every small label included, is Inter in sentence case. There is no
  monospace, all-caps, wide-tracked label style on this site: the owner reads
  it as the giveaway of AI-generated design, and it was removed on purpose.
  A heading that is really a small label opts out of the serif with
  `font-sans`. Sizes are checked as rendered, at 390px through 1920px:
  no text below 12px (figure text included, after the SVG is scaled), and
  no serif below 16px; Instrument Serif is a display face and goes thin and
  hard to read under that.
- **The page is `src/era/`.** The homepage is `EraHome.tsx` (styles in
  `era.css`) and a case study is `EraCaseStudy.tsx` (`case.css`, loaded with
  the main stylesheet, not the lazy chunk, or the prerendered page draws
  unstyled and jumps). One railed column; section headings sit in hairline
  bands across the window. The decoration is period objects: six helmets
  standing on the page (no display case behind them; the owner had the lit
  bays and shelf removed), a small digicam in the margin (112px; at 170 it
  outweighed the page), the Pioneer-style head unit, cars
  crossing the screen, Rossi along the footer with Stoner chasing him. (The
  rally-car CD albums and the tyre cursor were removed at the owner's
  request; don't bring them back.)
  Its images live in `public/era/` as WebP at twice their drawn size, are
  decorative (empty alt), and `robots.txt` keeps `/era/` out of Google
  Images: a helmet sits above the profile photo and must never become the
  page's search thumbnail. For the same reason the homepage loads its
  screenshots from `/era/shots/` (a build-time copy made by `prerender.mjs`)
  with empty alt, while case study pages use `/shots/`. The moving characters ignore
  `prefers-reduced-motion`, for the reason given in `OneeCompanion`.
- **The December 2026 merge.** The era page took its finish from
  sumitsharma.pro without copying its look. The hero is one block with two
  framings (the owner liked the reference's mobile layout, not its
  desktop): the photo is round, as the reference has it, everywhere (88px
  on desktop, 60px on a phone; the taped polaroid is gone). Above 640px the
  large name, pill links and the Poppins headline sit beside and below it;
  on a phone it is the reference's wireframe under the helmet band, with
  greeting, name and role beside the photo, one line naming
  OpenReachOut and Octo with small icon squares, how to reach the
  owner, the headline, and the page's sections as "Collections" rows.
  Also: warm paper tokens, one easing
  curve for every transition (`--ease`, cubic-bezier(0.23, 1, 0.32, 1)) at
  0.15s to 0.5s, section headings that clear from a blur as they arrive and
  rows that stagger in (`useSectionReveal` in `EraHome`; nothing is hidden
  in the prerendered HTML), a tinted pill under the hovered row, a greeting
  that cycles Hello, Namaste and Namaskara (Latin letters, so no missing
  font), copy-email, and 44px touch targets. OpenReachOut
  leads the "Products" section with `ShotDeck`: the front card
  drops behind the stack every 4.2s while on screen, stops for good once
  someone uses a control, has a pause button, and does not autoplay under
  reduced motion. Its homepage images come from `/era/shots/` with empty alt,
  like the Octo screenshot under it.
- **Figures.** A case study shows the figure only when
  it has no screenshot; with one, its stages stay as screen-reader text.
  Figures are generated from the case study's `pipeline` data, never drawn
  by hand, and wrap by measured text width so nothing runs out of its box.
- **Desktop renders at 90%.** From 1024px the root font size is 90%, so the
  rem-based layout reads like browser zoom at 90%. The smallest labels use
  `max(12px, …)` so they keep the 12px floor at that scale.
- **Fonts swap, never `optional`.** `optional` left Firefox on Arial and Times
  for the whole visit. Faces use `font-display: swap` with metric-matched
  local fallbacks (`src/fonts.css`), and widths that must hold through the
  swap are in `em`, not `ch` (`ch` follows the current font's "0").
- **Accessibility is enforced.** The site scores 100 on axe/Lighthouse
  accessibility. Watch list structure in particular: a `<dl>` may wrap each
  `<dt>`/`<dd>` pair in one `<div>`, never two nested ones.

## The agent surface

If you change routes, you change all of these — check each one:

- `/<route>/index.md` — markdown twin, with YAML frontmatter. Routes are
  `/`, `/about`, `/contact`, `/work/<slug>`, `/services/<slug>` and
  `/legal/<doc>`; a new route type also needs `PAGE_ROUTE` in `middleware.ts`
  and a group in `scripts/content-dates.mjs`. A new case study needs
  `npm run dates`
- `MOVED` in `middleware.ts`: where each removed page (HTML, twin and `.md`)
  redirects. Public projects go to their GitHub repositories, the rest to the
  closest page here
- `Accept: text/markdown`, `?mode=agent`, and answer-engine user agents all
  resolve to the twin, via `middleware.ts`
- `/api/v1/...` — read-only JSON, described by `/openapi.json` (also
  `/openapi.yaml` and `/.well-known/openapi.yaml`, with
  `/.well-known/ai-plugin.json` pointing at it; all generated from one object)
- `/mcp` — read-only MCP server (Streamable HTTP) in `middleware.ts`; its tool
  table is exported and `scripts/build-api.mjs` generates
  `/.well-known/mcp/server-card.json` from it, so add a tool in one place
- `/a2a` — read-only A2A agent (JSON-RPC, A2A 1.0 and 0.3) in `middleware.ts`.
  It only quotes published answers (FAQ, case-study questions, the profile
  summary) with their source URL; never give it a model or a way to compose
  text, or it can say things the site does not. Its skill table is exported
  and `scripts/build-api.mjs` generates `/.well-known/agent-card.json` from it
- `/mcp/docs` — a second read-only MCP server over the developer docs
  (`DOCS_MCP_TOOLS` in `middleware.ts`). Its card is generated to
  `/.well-known/mcp/docs-server-card.json` and also served at
  `/mcp/docs/.well-known/mcp/server-card.json`, because the host-level card
  describes `/mcp` and a checker comparing it to this server reports drift
- `/ask` — NLWeb (v0.55, list mode, JSON or SSE) in `middleware.ts`. Same
  rule as `/a2a`: it only returns published answers (`publishedAnswers()`),
  never generated text
- List endpoints take `?limit` and `?cursor` (paged in `middleware.ts`, the
  fields declared in the OpenAPI spec); `<document>.md` serves a markdown
  view of non-page documents such as `/llms.txt.md`
- `/pricing.md` — everything is free and no hiring rates are published;
  generated by `build-api.mjs`
- `plugin.json` and `mcp.json` at the repo root — the Agent Plugins manifest
  for both MCP servers; keep the server URLs in step with `middleware.ts`
- `.claude-plugin/marketplace.json` — a Claude Code plugin marketplace: the
  four agent skills (each fetched from its own repo) and `harshith-portfolio`,
  which declares both MCP servers; check with `claude plugin validate .`
- **Not in any MCP or agent directory, on purpose.** Both servers were in the
  official MCP Registry until December 2026; Glama, Lufi and others copied the
  entries, and those pages competed with the site for the owner's name. Don't
  publish there again. The `a2acards.com` extension in the agent card is that
  site's opt-out and must stay
- `/auth.md` — states that no credentials exist; generated by `build-api.mjs`
- `/.well-known/ard.json` (and the identical predecessor `ai-catalog.json`) —
  the Agentic Resource Discovery manifest, generated in `build-api.mjs` from
  the OpenAPI spec, `MCP_TOOLS`, `A2A_SKILLS` and `src/data/skills.ts`. It
  lists agentic resources only, never plain documents. A published skill needs
  `skillFile` (raw SKILL.md URL, checked to resolve) and 2-5 `queries`. Every
  page links it with `<link rel="ard">`. Check with the spec's conformance
  tool: `conformance-test manifest dist/.well-known/ard.json` from
  github.com/ards-project/ard-spec
- `/.well-known/agent-card.json`, `/.well-known/agent-skills/index.json`,
  `/.well-known/api-catalog`
- `/llms.txt`, `/llms-full.txt`, `/agents.md`, `/sitemap.xml`, `/schema-map.xml`

`public/agents.md` is a different document with a different audience: it tells
an agent *reading the site* what the site is a good source for. This file tells
an agent *editing the repository* how the repository works.
