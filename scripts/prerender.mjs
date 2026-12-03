/**
 * Build-time static prerender.
 *
 * Runs after `vite build` (client) and `vite build --ssr` (server bundle).
 * For every route it renders the real React tree to HTML and writes a static
 * file, so a crawler that does not execute JavaScript still receives the full
 * page text — which is most AI answer-engine crawlers, and the reason the
 * case studies were previously invisible to them.
 *
 * It also rewrites per-route <title>, description, canonical and OG/Twitter
 * tags. Before this, index.html shipped one hardcoded canonical pointing at
 * "/", which every route inherited: that tells Google the case studies are
 * duplicates of the homepage rather than pages worth indexing.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIST = join(ROOT, "dist");

/** A dynamic import takes a URL, and a bare Windows path is not one: the drive
 *  letter parses as an unsupported scheme and the import throws before the
 *  build reaches prerendering. Routed through file:// it runs the same on
 *  Windows as on Linux. */
const mod = (p) => pathToFileURL(join(ROOT, p)).href;

const {
  render,
  routeSeo,
  allRoutes,
  ORIGIN,
  caseStudies,
  guides,
  projects,
  NAME,
  EMAIL,
  GITHUB,
  LINKEDIN,
  faqs,
  agentSkills,
  profileDocs,
  contentDate,
  facts,
  approach,
  approachLead,
  capabilities,
  availability,
  experience,
  headlineRole,
  stackList,
  identitySentence,
  pitch,
  legalDocs,
  LEGAL_UPDATED,
} = await import(mod("dist-ssr/entry-server.js"));

let template = await readFile(join(DIST, "index.html"), "utf8");

// UTC, so a timestamp near midnight names the same month on every machine.
const monthYear = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

// The homepage's work cards load their screenshots from /era/shots/, a copy
// of the same hashed files under the path robots.txt keeps out of Google
// Images: with them indexable, Google showed a project screenshot instead of
// the profile photo for questions about the owner. Case study pages keep
// /shots/, where the screenshot is the right image.
await mkdir(join(DIST, "era/shots"), { recursive: true });
for (const cs of Object.values(caseStudies)) {
  const file = cs.shot && (cs.shot.small ?? cs.shot.src);
  if (file) await copyFile(join(DIST, file), join(DIST, "era", file));
  // The homepage's slideshow of the lead project, same reasoning.
  for (const g of cs.gallery ?? []) {
    for (const f of [g.src, g.small]) await copyFile(join(DIST, f), join(DIST, "era", f));
  }
}

// --------------------------------------------- keep the stylesheet in <head>
//
// This has been wrong in both directions, so the reasoning is written down.
//
// It started as Vite's <link rel="stylesheet"> in <head>. That was replaced by
// inlining the whole sheet, to remove a render-blocking round trip: mobile
// PageSpeed measured ~150ms of request and ~450ms of blocking.
//
// Inlining moved the cost somewhere worse. 41KB of CSS sat in <head> ahead of
// every word of content, so <body> did not begin until 42% of the way through
// the document, and an agent reading with a byte budget spent it on a
// stylesheet and reported a truncated body with "incomplete FAQ sections".
//
// The obvious next move — inline it at the END of body — fixed that and broke
// something worse. A stylesheet after the content does not block the first
// paint, so the browser paints the document unstyled and restyles when it gets
// there. Measured on a throttled connection against this build: at 300ms and
// still at 1200ms the h1 rendered at the browser default 32px on a transparent
// background. Over a second of raw HTML on screen. Lighthouse reported CLS 0
// throughout, because nothing moved — it was simply unstyled, and CLS does not
// measure that.
//
// So: the sheet stays an external file linked from <head>. The link blocks the
// first paint, which is the property that prevents the flash. It costs one
// request for ~9KB gzipped on a connection that is already open, and it keeps
// <head> at a few KB so the document is content almost immediately.
//
// The rule to keep: CSS that must apply before the first paint belongs in
// <head>. Bytes that no reader needs — structured data, below-the-fold
// anything — belong after the content. Those are different questions and
// answering them with one move is what produced both bugs.
{
  if (!/<link\s+rel="stylesheet"[^>]*href="\/assets\/[^"]+\.css"/i.test(template)) {
    throw new Error(
      "prerender: no stylesheet <link> in <head> — the flash-of-unstyled-content guard depends on it",
    );
  }
}

// ------------------------------- generate the Selected-work ItemList schema
//
// This used to be a hand-maintained array in index.html duplicating
// `projects`, and it rotted exactly the way a duplicated list does: it still
// advertised /work/creative-ops-pipeline to search engines after that route
// had been retired, so the structured data pointed at a redirect. It is now
// generated from the same array the page renders, in the same order, and
// cannot disagree with it.
{
  const items = projects
    .filter((p) => p.hasCaseStudy)
    .map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${ORIGIN}/work/${p.slug}`,
      name: `${p.title} — ${p.outcome.replace(/\s+/g, " ").trim()}`,
    }));
  const list = { "@type": "ItemList", name: "Selected work", itemListElement: items };
  if (!template.includes('"__ITEMLIST__"')) {
    throw new Error("prerender: __ITEMLIST__ marker missing from index.html");
  }
  template = template.replace('"__ITEMLIST__"', JSON.stringify(list));
}
// The block above was once deleted in an unrelated edit and the literal string
// "__ITEMLIST__" shipped in the homepage graph for weeks, because nothing
// checked the output. Any placeholder of this shape left in the template now
// fails the build.
{
  const left = template.match(/"__[A-Z_]+__"/g);
  if (left) throw new Error(`prerender: unreplaced placeholder(s) ${left.join(", ")} in index.html`);
}


// ------------------------------------------- drop developer comments
//
// index.html is heavily commented, and every comment shipped in every page:
// 2.2KB each, 1.1KB of it in <head> ahead of any content. One of them quotes
// "<h1>", which naive SEO and answer-engine scanners counted as a second
// heading on every page. Stripped from the template only: React's own
// comment markers (<!-- -->, <!--$-->) arrive later with the rendered app
// and are needed for hydration, so they are never touched here.
template = template.replace(/<!--(?!\[if)[\s\S]*?-->\s*/g, "");

// ------------------------------------------- move JSON-LD out of <head> too
//
// Structured data is metadata about the page, not part of it, and Google
// reads JSON-LD from <body> exactly as it reads it from <head>. In <head> it
// was another 14KB in front of the first sentence, for no benefit to any
// reader — human or machine.
{
  const blocks = template.match(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/gi,
  );
  if (blocks) {
    for (const b of blocks) template = template.replace(b, "");
    template = template.replace("</body>", `${blocks.join("")}</body>`);
  }
}

const escapeAttr = (s) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Replace the content attribute of a meta tag matched by name or property. */
function setMeta(html, selector, value) {
  // Walk the <meta> tags and rewrite content on the one carrying `selector`.
  //
  // This used to build one regex spanning the whole tag, which quietly never
  // matched: `selector` already includes its value (name="description"), and
  // the pattern then appended another \s*=\s*"..." after it, so it was looking
  // for name="description"="...". Titles and canonicals had their own regexes
  // and were fine, which is exactly why the failure was invisible — every
  // route shipped the homepage's description and OG tags. Matching per tag and
  // touching only `content` is both correct and much harder to get wrong.
  const literal = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  let matched = false;
  const out = html.replace(/<meta\b[^>]*>/gi, (tag) => {
    if (matched || !new RegExp(literal, "i").test(tag)) return tag;
    if (!/content\s*=\s*"/i.test(tag)) return tag;
    matched = true;
    return tag.replace(
      /(content\s*=\s*")[^"]*(")/i,
      `$1${escapeAttr(value)}$2`,
    );
  });
  if (!matched) {
    throw new Error(
      `prerender: no <meta> tag matched ${selector} — index.html changed shape?`,
    );
  }
  return out;
}

/** Route-specific structured data. The homepage keeps the full @graph
 *  (Person/WebSite/ProfilePage/ItemList); inner pages get a
 *  leaner graph describing that page plus a breadcrumb trail. */
function jsonLdFor(path, seo) {
  const personId = `${ORIGIN}/#person`;
  const slug = path.startsWith("/work/") ? path.slice("/work/".length) : null;
  const cs = slug ? caseStudies[slug] : null;
  const guide = path.startsWith("/guides/") ? guides.find((g) => `/guides/${g.slug}` === path) : null;

  // Two levels: every page here sits directly under the homepage. This used
  // to insert a middle level named "Work" for case studies and "Legal" for
  // everything else, both pointing at the homepage, so /about and /contact
  // told Google they were legal pages and the middle crumb named a page that
  // does not exist.
  const profileDoc = profileDocs[path.replace("/", "")];
  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: cs ? cs.title : guide ? guide.title : profileDoc ? profileDoc.title : seo.title.split(" | ")[0],
        item: seo.canonical,
      },
    ],
  };

  const graph = [breadcrumb];

  // /about is an AboutPage, not a second ProfilePage: the homepage is the
  // profile page, and two ProfilePages for one person split the same query
  // (see src/data/seo.ts). It points at the homepage's Person node rather
  // than defining a second one, and carries its visible questions.
  if (path === "/about") {
    graph.unshift({
      "@type": "AboutPage",
      "@id": `${seo.canonical}#profilepage`,
      url: seo.canonical,
      name: seo.title,
      isPartOf: { "@id": `${ORIGIN}/#website` },
      mainEntity: { "@id": personId },
    });
  }
  if (profileDoc?.qa) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${seo.canonical}#questions`,
      url: seo.canonical,
      mainEntity: profileDoc.qa.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    });
  }

  if (cs) {
    const project = projects.find((p) => p.slug === slug);
    graph.unshift({
      "@type": "Article",
      "@id": `${seo.canonical}#article`,
      headline: `${cs.title} — ${cs.kicker}`,
      name: cs.title,
      description: cs.outcome,
      author: { "@id": personId },
      creator: { "@id": personId },
      mainEntityOfPage: seo.canonical,
      url: seo.canonical,
      inLanguage: "en",
      datePublished: cs.published,
      dateModified: contentDate(path),
      isPartOf: { "@id": `${ORIGIN}/#website` },
      about: cs.tech,
      keywords: (project?.tags ?? cs.tech).join(", "),
      ...(cs.sources?.length
        ? { citation: cs.sources.map((s) => ({ "@type": "CreativeWork", name: s.label, url: s.href })) }
        : {}),
      // Google's generative-AI guidance is explicit that images give a page
      // surfaces beyond a plain link, so the screenshot is declared rather
      // than left for a crawler to infer from the markup.
      ...(cs.shot
        ? {
            image: {
              "@type": "ImageObject",
              url: `${ORIGIN}${cs.shot.src}`,
              width: cs.shot.width,
              height: cs.shot.height,
              caption: cs.shot.alt,
            },
          }
        : // No product screenshot (internal or not deployed): the site's
          // social image, so the Article still carries one as Google's
          // Article guidance recommends.
          {
            image: {
              "@type": "ImageObject",
              url: `${ORIGIN}/og-image.png`,
              width: 1200,
              height: 630,
            },
          }),
    });
    // The questions shown on the page, so the markup matches visible text.
    if (cs.questions?.length) {
      graph.push({
        "@type": "FAQPage",
        "@id": `${seo.canonical}#questions`,
        url: seo.canonical,
        mainEntity: cs.questions.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      });
    }
    graph.unshift({
      "@type": "Person",
      "@id": personId,
      name: NAME,
      url: `${ORIGIN}/`,
    });
  }

  if (guide) {
    graph.unshift({
      "@type": "Article",
      "@id": `${seo.canonical}#article`,
      headline: guide.title,
      name: guide.title,
      description: guide.summary,
      author: { "@id": personId },
      mainEntityOfPage: seo.canonical,
      url: seo.canonical,
      inLanguage: "en",
      datePublished: guide.published,
      dateModified: contentDate(path),
      isPartOf: { "@id": `${ORIGIN}/#website` },
      // The case studies each section is taken from, as the page links them.
      citation: [...new Set(guide.sections.flatMap((s) => s.from))].map((s) => ({
        "@type": "CreativeWork",
        name: caseStudies[s].title,
        url: `${ORIGIN}/work/${s}`,
      })),
      image: { "@type": "ImageObject", url: `${ORIGIN}/og-image.png`, width: 1200, height: 630 },
    });
    graph.push({
      "@type": "FAQPage",
      "@id": `${seo.canonical}#questions`,
      url: seo.canonical,
      mainEntity: guide.questions.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    });
    graph.unshift({ "@type": "Person", "@id": personId, name: NAME, url: `${ORIGIN}/` });
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}

// Full ISO 8601 in canonical UTC.
//
// A bare "2026-08-10" is a valid schema.org Date, but Google's ProfilePage
// parser rejected it as "Invalid datetime value for dateModified" — it wants a
// datetime. Trailing Z rather than +00:00: both are valid ISO 8601, but Z is
// the form Google's own examples use and the one every parser accepts, and
// Search Console flagged the value again after the +00:00 change.
//
// Stamped at build time rather than hardcoded, so it cannot go stale.
const BUILD_TIME = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");

function applySeo(html, path, seo, appHtml) {
  let out = html.replace("BUILD_TIMESTAMP", contentDate(path));

  out = out.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeAttr(seo.title)}</title>`,
  );
  out = setMeta(out, 'name="description"', seo.description);
  out = out.replace(
    /(<link\s+rel="canonical"\s+href=")[^"]*(")/i,
    `$1${seo.canonical}$2`,
  );

  out = setMeta(out, 'property="og:title"', seo.title);
  out = setMeta(out, 'property="og:description"', seo.description);
  out = setMeta(out, 'property="og:url"', seo.canonical);
  out = setMeta(out, 'property="og:image:alt"', seo.title);
  out = setMeta(out, 'property="og:type"', seo.ogType);
  // Gemini's note: the social titles must match the page title exactly.
  out = setMeta(out, 'name="twitter:title"', seo.title);
  out = setMeta(out, 'name="twitter:description"', seo.description);

  if (path !== "/") {
    out = out.replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script type="application/ld+json">${jsonLdFor(path, seo)}</script>`,
    );
  } else {
    // Append FAQPage to the homepage graph, built from the same `faqs` array
    // the component renders, so the structured data cannot drift from the
    // questions actually on the page.
    //
    // This no longer earns a Google rich result. Google deprecated the FAQ
    // rich result on 2026-05-07 and removed its documentation, so the markup
    // buys nothing in Search — kept because it is still valid schema.org that
    // other parsers read, and because the node costs a few hundred bytes. Do
    // not add it expecting FAQ snippets back.
    //
    // Google dropped FAQ rich results in May 2026, which is why the component
    // itself carries no schema. This is not for rich results — agents parse
    // FAQPage to answer "what does this person do" without reading the whole
    // page, and the markup is accurate regardless of what Google renders.
    out = out.replace(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/i,
      (_m, json) => {
        const graph = JSON.parse(json);
        graph["@graph"].push({
          "@type": "FAQPage",
          "@id": `${ORIGIN}/#faq`,
          isPartOf: { "@id": `${ORIGIN}/#website` },
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        });
        return `<script type="application/ld+json">${JSON.stringify(graph)}</script>`;
      },
    );
  }

  out = out.replace(
    /<div id="root"><\/div>/,
    `<div id="root">${appHtml}</div>`,
  );

  return out;
}

// ------------------------------------------------------- markdown page bodies
//
// llms.txt v2 asks for a clean markdown version of any page an agent might
// need, served at the page's own URL. Routes here have no file extension, so
// the spec's rule for those applies: append index.md. /work/maestro therefore
// answers at /work/maestro/index.md.
//
// These are generated from the same modules the React pages render from, so a
// page and its markdown twin cannot drift apart.

const mdPathFor = (path) =>
  path === "/" ? "/index.md" : `${path.replace(/\/$/, "")}/index.md`;

/** Case study body, with headings starting at `depth`. */
function caseStudyBody(cs, depth) {
  const h = "#".repeat(depth);
  const L = [];
  // The page's in-progress notice, so an agent reading the twin gets the
  // same caveat a person reading the page does.
  if (cs.inProgress) L.push(`**Status: in progress.** ${cs.inProgress}`, "");
  if (cs.meta?.length) {
    L.push(cs.meta.map((m) => `- **${m.label}:** ${m.value}`).join("\n"), "");
  }
  if (cs.problem?.length) L.push(`${h} The problem`, "", cs.problem.join("\n\n"), "");
  if (cs.build?.length) L.push(`${h} What I built`, "", cs.build.join("\n\n"), "");
  if (cs.pipeline?.length) {
    L.push(`${h} Pipeline`, "");
    for (const stage of cs.pipeline) {
      const nodes = stage.nodes
        .map((n) => (n.detail ? `${n.label} (${n.detail})` : n.label))
        .join(" → ");
      L.push(`- **${stage.title}:** ${nodes}`);
    }
    L.push("");
  }
  if (cs.howItWorks?.length) {
    L.push(`${h} The judgment calls`, "");
    for (const item of cs.howItWorks) L.push(`**${item.title}**`, "", item.body, "");
  }
  if (cs.results?.length) {
    L.push(`${h} What it changed`, "");
    for (const r of cs.results) L.push(`**${r.label}:** ${r.body}`, "");
  }
  if (cs.questions?.length) {
    L.push(`${h} Questions this answers`, "");
    for (const item of cs.questions) L.push(`**${item.q}**`, "", item.a, "");
  }
  if (cs.tech?.length) L.push(`${h} Built with`, "", cs.tech.join(", "), "");
  if (cs.sources?.length) {
    L.push(`${h} Sources`, "", cs.sources.map((s, i) => `${i + 1}. [${s.label}](${s.href})`).join("\n"), "");
  }
  if (cs.links?.length) {
    L.push(
      `${h} Links`,
      "",
      cs.links.map((l) => `- [${l.label}](${l.href})`).join("\n"),
      "",
    );
  }
  return L;
}

/** Guide body, with headings starting at `depth`. Every case study a section
 *  draws on is linked as markdown, so an agent can follow a claim to its
 *  source without leaving the agent-readable surface. */
function guideBody(g, depth) {
  const h = "#".repeat(depth);
  const md = (slug) => `[${caseStudies[slug].title}](${ORIGIN}/work/${slug}/index.md)`;
  return [
    ...g.sections.flatMap((s) => [
      `${h} ${s.h}`,
      "",
      ...s.p.flatMap((p) => [p, ""]),
      ...(s.table
        ? [
            `${s.table.caption}:`,
            "",
            `| ${s.table.head.join(" | ")} |`,
            `| ${s.table.head.map(() => "---").join(" | ")} |`,
            ...s.table.rows.map((r) => `| ${r.join(" | ")} |`),
            "",
          ]
        : []),
      ...(s.from.length ? [`From the case ${s.from.length > 1 ? "studies" : "study"}: ${s.from.map(md).join(", ")}.`, ""] : []),
    ]),
    `${h} Questions this answers`,
    "",
    ...g.questions.flatMap((q) => [`${h}# ${q.q}`, "", q.a, ""]),
  ];
}

function markdownFor(path, seo) {
  const abs = (p) => `${ORIGIN}${p}`;
  const slug = path.startsWith("/work/") ? path.slice("/work/".length) : null;

  if (slug) {
    const cs = caseStudies[slug];
    return [
      `# ${cs.title} — ${cs.kicker}`,
      "",
      `> ${cs.outcome}`,
      "",
      `Case study by ${NAME}, ${headlineRole}, Bengaluru, India.`,
      `Canonical page: ${seo.canonical}`,
      "",
      ...caseStudyBody(cs, 2),
    ].join("\n");
  }

  const guide = path.startsWith("/guides/") ? guides.find((g) => `/guides/${g.slug}` === path) : null;
  if (guide) {
    return [
      `# ${guide.title}`,
      "",
      `> ${guide.summary}`,
      "",
      `Guide by ${NAME}, ${headlineRole}, Bengaluru, India.`,
      `Canonical page: ${seo.canonical}`,
      "",
      ...guideBody(guide, 2),
    ].join("\n");
  }

  if (path.startsWith("/legal/")) {
    const doc = legalDocs[path.slice("/legal/".length)];
    return [
      `# ${doc.title}`,
      "",
      `> ${doc.intro}`,
      "",
      `Last updated: ${LEGAL_UPDATED}. Canonical page: ${seo.canonical}`,
      "",
      ...doc.sections.flatMap((s) => [`## ${s.h}`, "", ...s.p, ""]),
      "This is a plain-language summary for a personal site, not formal legal advice.",
      `For anything specific, email ${EMAIL}.`,
      "",
    ].join("\n");
  }

  // About and contact: the entity pages, rendered as markdown from the same
  // document the component renders so the two cannot drift.
  const profileSlug = path.replace("/", "");
  if (profileDocs[profileSlug]) {
    const doc = profileDocs[profileSlug];
    return [
      `# ${doc.title} — ${NAME}`,
      "",
      `> ${doc.description}`,
      "",
      `Canonical page: ${seo.canonical}`,
      "",
      doc.intro,
      "",
      ...doc.sections.flatMap((sec) => [`## ${sec.h}`, "", ...sec.p, ""]),
      ...(doc.qa
        ? [`## ${doc.qa.h}`, "", ...doc.qa.items.flatMap((item) => [`### ${item.q}`, "", item.a, ""])]
        : []),
    ].join("\n");
  }

  // Homepage: the overview an agent should read first, with every onward link
  // pointing at markdown rather than back into HTML.
  return [
    `# ${NAME} — ${headlineRole}`,
    "",
    `> ${routeSeo["/"].description}`,
    "",
    `Canonical page: ${seo.canonical}`,
    "",
    // Identity first, and stated plainly.
    //
    // This block exists because of a measured failure. An audit of the site
    // asked a model "find an AI engineer in Bengaluru to hire" and it
    // answered, correctly, that the evidence held no contact details and no
    // availability: the twin opened straight into a project list, and the
    // About section — which carries the location, the working title and the
    // availability line — was never in it at all. Every AI crawler reads this
    // file rather than the HTML, so that section was invisible to all of them.
    //
    // Nothing here is new to the site. Each line is rendered visibly in the
    // About section, which is what Google's AI-features guidance asks for:
    // structured data, and by extension the agent surface, should match what
    // a person sees.
    "## Who this is",
    "",
    identitySentence,
    "",
    `${pitch.lead} ${pitch.serif} ${pitch.how}`,
    "",
    pitch.standing,
    "",
    ...facts.map((f) => `- **${f.k}:** ${f.v}`),
    ...experience.map((e) => `- **${e.when}:** ${e.title}, ${e.org}. ${e.note}`),
    `- **Stack:** ${stackList}`,
    `- **Availability:** ${availability}`,
    `- **Contact:** ${EMAIL}`,
    "",
    // The method, step by step, each step naming the case studies it comes
    // from: the same section the homepage shows as "How I build".
    "## How I build",
    "",
    approachLead,
    "",
    ...approach.flatMap((st, i) => [`${i + 1}. **${st.title}.** ${st.body} (From: ${st.from.map((sl) => `[${caseStudies[sl].title}](${abs(mdPathFor(`/work/${sl}`))})`).join(", ")}.)`]),
    "",
    "## What I build",
    "",
    ...capabilities.map((c) => `- **${c.title}:** ${c.body}`),
    "",
    "## Selected work",
    "",
    ...projects.map((p) => {
      const md = p.hasCaseStudy ? abs(mdPathFor(`/work/${p.slug}`)) : null;
      const links = p.links.map((l) => `[${l.label}](${l.href})`).join(" · ");
      // An agent asked what the site is reported the projects as undated.
      // The only date the data holds is when each case study went up, so it
      // is stated as exactly that, never as when the project was built.
      const cs = caseStudies[p.slug];
      return (
        `- **${p.title}**${p.kicker ? ` — ${p.kicker}` : ""}: ${p.outcome}` +
        (md ? ` [Case study](${md}).` : "") +
        (cs?.published ? ` Case study published ${monthYear.format(new Date(cs.published))}.` : "") +
        (links ? ` ${links}` : "")
      );
    }),
    "",
    "## Questions worth asking",
    "",
    ...faqs.flatMap((f) => [`**${f.q}**`, "", f.a, ""]),
    "## Agent skills",
    "",
    "Packaged capability rather than deployed product: instructions plus executable drivers, loaded by a coding agent when a task matches.",
    "",
    ...agentSkills.map(
      (s) =>
        `- **${s.name}**${s.repo ? ` ([repo](${s.repo}))` : ""} — ${s.tagline}. ${s.premise}` +
          (s.listings?.length ? ` Also listed: ${s.listings.map((l) => `[${l.label}](${l.href})`).join(", ")}.` : ""),
    ),
    "",
    "## Elsewhere",
    "",
    `- [GitHub](${GITHUB})`,
    `- [LinkedIn](${LINKEDIN})`,
    `- Email: ${EMAIL}`,
    `- [Every case study in one file](${abs("/llms-full.txt")})`,
    "",
    "## For agents",
    "",
    // The footer's "For agents" column, with what each surface is for, so
    // ?mode=agent on the homepage says how to call the site as well as what
    // it says. Everything is read-only and needs no credentials.
    "Every surface is public and read-only: no key, no account, no rate limit beyond the CDN's own.",
    "",
    `- [JSON API](${abs("/api")}): profile, projects, case studies, FAQ and skills; described by [OpenAPI 3.1](${abs("/openapi.json")}).`,
    `- [MCP server](${abs("/mcp")}): the same content as MCP tools and resources (Streamable HTTP). Docs over MCP at ${abs("/mcp/docs")}.`,
    `- [A2A agent](${abs("/a2a")}): answers questions by quoting the site's published answers ([agent card](${abs("/.well-known/agent-card.json")})).`,
    `- [NLWeb](${abs("/ask")}): \`/ask?query=...\` returns matching published answers and case studies.`,
    `- [Authentication](${abs("/auth.md")}): none exists, and why. [Pricing](${abs("/pricing.md")}): what is free and what is not published.`,
    `- [Developer portal](${abs("/developers")}) and [llms.txt](${abs("/llms.txt")}).`,
    "",
  ].join("\n");
}

/**
 * YAML frontmatter for a markdown twin.
 *
 * An agent that fetches the markdown gets the document but none of the context
 * around it: which URL it is the canonical version of, when it last changed,
 * what it is called. Without that it either re-fetches the HTML page to find
 * out or guesses. Four keys up front cost one line each and remove the second
 * request.
 *
 * `last-updated` is the commit that last touched the source behind the page,
 * for the same reason the sitemap uses it: a build timestamp changes on every
 * deploy and so tells a reader nothing about whether the content moved.
 */
function frontmatter(path, seo) {
  const yaml = (v) => `"${String(v).replace(/"/g, '\\"')}"`;
  return [
    "---",
    `title: ${yaml(seo.title)}`,
    `description: ${yaml(seo.description)}`,
    `canonical: ${yaml(seo.canonical)}`,
    `last-updated: ${yaml(contentDate(path))}`,
    ...(path.startsWith("/work/") && caseStudies[path.slice(6)]
      ? [`published: ${yaml(caseStudies[path.slice(6)].published)}`]
      : []),
    ...(path.startsWith("/guides/")
      ? [`published: ${yaml(guides.find((g) => `/guides/${g.slug}` === path)?.published ?? "")}`]
      : []),
    `author: ${yaml(NAME)}`,
    // The identity fields an answer engine needs to place this person, on
    // every page rather than only the homepage: an agent that lands on a case
    // study should still be able to say who wrote it, where they are and how
    // to reach them, without a second fetch.
    `author-role: ${yaml(facts.find((f) => f.k === "Role")?.v ?? "")}`,
    `author-title: ${yaml(headlineRole)}`,
    `author-employer: ${yaml("DemandNXT")}`,
    `author-location: ${yaml(facts.find((f) => f.k === "Based in")?.v ?? "")}`,
    `author-availability: ${yaml(availability)}`,
    `author-email: ${yaml(EMAIL)}`,
    `content-type: "text/markdown"`,
    `html-version: ${yaml(seo.canonical)}`,
    "---",
    "",
  ].join("\n");
}

// ---------------------------------------------------------------- prerender

let count = 0;
for (const path of allRoutes) {
  const seo = routeSeo[path];
  const appHtml = await render(path);
  let html = applySeo(template, path, seo, appHtml);

  // llms.txt v2 discovery: rel="alternate" type="text/markdown" points at this
  // page's markdown twin, rel="describedby" at the llms.txt covering it. Both
  // sit next to the canonical so anything already parsing <head> link
  // relations finds them without a second pass.
  const mdPath = mdPathFor(path);
  html = html.replace(
    /(<link\s+rel="canonical"[^>]*>)/i,
    `$1<link rel="alternate" type="text/markdown" href="${ORIGIN}${mdPath}">` +
      `<link rel="describedby" href="${ORIGIN}/llms.txt">`,
  );

  const dir = path === "/" ? DIST : join(DIST, path.replace(/^\//, ""));
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "index.html"), html, "utf8");
  await writeFile(
    join(dir, "index.md"),
    frontmatter(path, seo) + markdownFor(path, seo),
    "utf8",
  );
  count++;
}

// ------------------------------------------------------------------- 404
//
// Every unknown path used to return the homepage with HTTP 200. An agent
// probing for /openapi.json, /.well-known/api-catalog or /developers got a
// 126KB HTML page and a success status, so it concluded those resources
// existed and were malformed — one soft-404 manufacturing several false
// findings at once.
//
// Vercel serves 404.html with a real 404 status for any path the filesystem
// does not resolve, which works because every real route is prerendered to
// its own file. The SPA catch-all rewrite that used to swallow these is gone.
//
// This page is deliberately static: the client bundle is stripped out. With
// it, React would boot, match the "*" route and redirect the visitor to the
// homepage, turning a useful 404 into a bounce. It carries noindex for the
// same reason a soft-404 is bad — nobody should index it — and points both
// agents and people at the machine-readable indexes.
{
  const body = `<main class="shell" style="min-height:70vh;display:flex;flex-direction:column;justify-content:center;gap:1.25rem;padding-top:8rem;padding-bottom:6rem;max-width:44rem">
<p style="font-family:var(--font-mono,monospace);font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:var(--accent-ink,#b4530a)">404</p>
<h1 style="font-size:clamp(2rem,5vw,3rem);font-weight:600;letter-spacing:-.02em;line-height:1.05;margin:0">That page isn't here.</h1>
<p style="font-size:1.05rem;line-height:1.6;color:var(--dim,#565b67);margin:0">The address may be mistyped, or the page may have moved. Everything this site publishes is listed below.</p>
<ul style="list-style:none;padding:0;margin:.5rem 0 0;display:flex;flex-direction:column;gap:.6rem;font-size:1rem">
<li><a href="/" style="color:var(--accent-ink,#b4530a)">Home</a> — selected work, capabilities and contact</li>
<li><a href="/sitemap.xml" style="color:var(--accent-ink,#b4530a)">/sitemap.xml</a> — every page on this site</li>
<li><a href="/llms.txt" style="color:var(--accent-ink,#b4530a)">/llms.txt</a> — the index written for agents</li>
<li><a href="/llms-full.txt" style="color:var(--accent-ink,#b4530a)">/llms-full.txt</a> — every case study in one file</li>
</ul>
<p style="font-size:.9rem;color:var(--faint,#636978);margin:1rem 0 0">Each page also serves a markdown twin at the same address with <code>/index.md</code> appended.</p>
</main>`;

  let notFound = template
    .replace(/<title>[\s\S]*?<\/title>/i, "<title>404 — page not found | " + NAME + "</title>")
    .replace(/<script type="module"[^>]*><\/script>/i, "")
    .replace(/<div id="root"><\/div>/, `<div id="root">${body}</div>`)
    .replace("BUILD_TIMESTAMP", BUILD_TIME);
  notFound = setMeta(notFound, 'name="robots"', "noindex, follow");
  notFound = setMeta(notFound, 'name="description"', "Page not found. See /sitemap.xml for every page, or /llms.txt for the agent-readable index.");
  // A canonical on a 404 would name a URL that does not exist.
  notFound = notFound.replace(/<link\s+rel="canonical"[^>]*>/i, "");
  // The homepage graph (ProfilePage, dateModified, ItemList) describes a page
  // that this is not. Better no structured data than wrong structured data.
  notFound = notFound.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
    "",
  );
  await writeFile(join(DIST, "404.html"), notFound, "utf8");
}

// -------------------------------------------------------------- sitemap.xml
//
// Generated rather than hand-written. The hand-written one carried no <lastmod>
// at all and had to be edited by hand whenever a route appeared or a slug
// changed, so it could silently disagree with the routes actually built.
//
// lastmod is the last commit that touched the source behind a page, not the
// build time. Stamping "now" on every page every deploy is the fastest way to
// teach Google that this site's lastmod means nothing, and it stops being a
// crawl-scheduling signal at exactly the moment pages are sitting in
// "Discovered - currently not indexed".
//
const priorityFor = (path) =>
  path === "/" ? "1.0" : path.startsWith("/work/") ? "0.9" : path.startsWith("/guides/") ? "0.8" : "0.3";

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...allRoutes.map((path) =>
    [
      "  <url>",
      `    <loc>${ORIGIN}${path === "/" ? "/" : path}</loc>`,
      `    <lastmod>${contentDate(path)}</lastmod>`,
      `    <changefreq>monthly</changefreq>`,
      `    <priority>${priorityFor(path)}</priority>`,
      "  </url>",
    ].join("\n"),
  ),
  "</urlset>",
  "",
].join("\n");

await writeFile(join(DIST, "sitemap.xml"), sitemap, "utf8");

// ------------------------------------------- meta description length guard
//
// `CaseStudy.metaDescription` is documented as "120-160 characters" and that
// was the whole enforcement: a comment. Two descriptions shipped at 168 and
// 169 characters, and Bing flagged them — search engines truncate past ~160,
// so the end of the sentence is written for nobody.
//
// A documented rule with no check is a rule that holds until someone is in a
// hurry. This one now fails the build.
{
  const LIMIT = 160;
  const MIN = 25;
  const tooLong = [];
  for (const path of allRoutes) {
    const { description } = routeSeo[path];
    if (description.length > LIMIT || description.length < MIN) {
      tooLong.push(`${path} (${description.length})`);
    }
  }
  if (tooLong.length) {
    throw new Error(
      `prerender: meta description must be ${MIN}-${LIMIT} characters. ` +
        `Out of range: ${tooLong.join(", ")}`,
    );
  }
}

// -------------------------------------------------- screenshot cache safety

/**
 * Every screenshot is served with `Cache-Control: immutable, max-age=31536000`,
 * which is a promise that the bytes at that URL will never change. That promise
 * was broken once: two screenshots were swapped, corrected an hour later under
 * the same filenames, and every browser that had loaded the page in between
 * kept showing the wrong image — for a year, with no way to bust it.
 *
 * So the filename now carries a hash of the content, and this asserts the two
 * agree. Editing an image without renaming it fails the build instead of
 * silently shipping a file no cache will ever pick up.
 */
for (const cs of Object.values(caseStudies)) {
  if (!cs.shot) continue;
  const file = join(DIST, cs.shot.src.replace(/^\//, ""));
  const bytes = await readFile(file);
  const digest = createHash("sha256").update(bytes).digest("hex").slice(0, 8);
  const [name, stamp, ext] = basename(file).split(".");
  if (stamp !== digest || ext !== "webp") {
    throw new Error(
      `prerender: ${cs.shot.src} content hash is ${digest} — rename it to ` +
        `${name}.${digest}.webp and update caseStudies.ts, or caches will ` +
        `keep serving the old image forever.`,
    );
  }
}

// ------------------------------------------------------------ llms-full.txt

/** Flatten a case study for llms-full.txt. Shares caseStudyBody with the
 *  per-page markdown so the two renderings can never describe a project
 *  differently — only the heading depth and the preamble differ. */
function caseStudyMarkdown(slug, cs) {
  return [
    `## ${cs.title} — ${cs.searchKicker ?? cs.kicker}`,
    "",
    `URL: ${ORIGIN}/work/${slug}`,
    `Markdown: ${ORIGIN}/work/${slug}/index.md`,
    "",
    `**Outcome:** ${cs.outcome}`,
    "",
    ...caseStudyBody(cs, 3),
    "---",
    "",
  ].join("\n");
}

const llmsTxt = await readFile(join(ROOT, "public/llms.txt"), "utf8");
// Reuse the H1 + summary blockquote + intro paragraph from llms.txt verbatim so
// the two files can never describe the site differently. Paragraphs that talk
// about llms-full.txt are dropped: llms.txt points readers here, and copying
// that pointer into this file leaves it telling you to read what you are
// already reading.
const header = llmsTxt
  .split("\n## ")[0]
  .trimEnd()
  .split("\n\n")
  .filter((block) => !block.includes("llms-full.txt"))
  .join("\n\n");

const full = [
  header.replace(
    /^# .*$/m,
    `# ${NAME} — ${headlineRole} (full content)`,
  ),
  "",
  // The llms.txt spec allows one H1 only, followed by a blockquote, then any
  // number of non-heading sections, then H2-delimited sections — so this note
  // is a paragraph and every case study below is an H2.
  "This is the expanded companion to /llms.txt: the complete text of every case",
  "study on the site and every question in its FAQ, inlined so it can be read in",
  "one fetch without crawling each page or executing JavaScript.",
  "",
  ...Object.entries(caseStudies).map(([slug, cs]) =>
    caseStudyMarkdown(slug, cs),
  ),
  // The guides: the case studies' shared patterns, by question. Their
  // sections already link the studies above, so nothing is said twice.
  ...guides.map((g) =>
    [
      `## Guide: ${g.title}`,
      "",
      `URL: ${ORIGIN}/guides/${g.slug}`,
      `Markdown: ${ORIGIN}/guides/${g.slug}/index.md`,
      "",
      g.summary,
      "",
      ...guideBody(g, 3),
      "---",
      "",
    ].join("\n"),
  ),
  // The FAQ was the one body of text on the site missing from this file,
  // and it is the most answer-shaped text there is: questions in the words
  // people search with, answered with the specifics attached. Same list as
  // the page and the FAQPage schema.
  "## Frequently asked questions",
  "",
  `Source: ${ORIGIN}/#faq`,
  "",
  ...faqs.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
  "---",
  "",
  "## Contact",
  "",
  // Pulled from the shared constants rather than retyped: these were hardcoded
  // here and silently went stale when the LinkedIn URL changed, so llms-full.txt
  // kept shipping a dead profile link.
  `Site: ${ORIGIN}/`,
  `Email: ${EMAIL}`,
  `GitHub: ${GITHUB}`,
  `LinkedIn: ${LINKEDIN}`,
  "",
].join("\n");

await writeFile(join(DIST, "llms-full.txt"), full, "utf8");

console.log(
  `prerendered ${count} routes + sitemap + llms-full.txt (${(full.length / 1024).toFixed(1)}KB)`,
);
