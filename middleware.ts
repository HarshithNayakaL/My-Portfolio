import { next, rewrite } from "@vercel/edge";

/**
 * Edge routing for agents.
 *
 * Four jobs, all of them about handing a non-browser client the representation
 * it can actually use:
 *
 *   1. Content negotiation. A client that asks for markdown — via `Accept:
 *      text/markdown`, via `?mode=agent`, or by being a known answer-engine
 *      crawler — gets the route's markdown twin instead of the HTML page.
 *   2. A markdown 404 for a client that asked for markdown, with the recovery
 *      links it needs to find its way back.
 *   3. Routing the extensionless API paths (/api/v1/projects) onto the static
 *      JSON the build emits (/api/v1/projects.json).
 *   4. A JSON error body for anything else under /api. An agent that gets a
 *      126KB HTML error page back from an API call has no way to tell a
 *      missing record from a broken one.
 *
 * Static assets are excluded by the matcher so they never invoke this at all,
 * and anything with a file extension outside /api passes straight through —
 * without that guard a request for /index.md would be rewritten to
 * /index.md/index.md.
 */
export const config = {
  matcher: ["/((?!assets/|fonts/|icons/|shots/|_vercel/).*)"],
};

const PAGE_ROUTE = /^\/$|^\/(about|contact)$|^\/(work|services)\/[a-z0-9-]+$|^\/legal\/[a-z0-9-]+$/;

/**
 * `<route>.md` as well as `<route>/index.md`.
 *
 * llms.txt v2 specifies the index.md form for extensionless routes, and that
 * is what the pages advertise. But the reflex of an agent handed a URL is to
 * append `.md` to it, and a 404 there reads as "this site has no markdown"
 * even though every page has had a twin all along. Both spellings now resolve
 * to the same file; the advertised one stays canonical.
 */
const DOT_MD_ROUTE = /^(\/(?:work|services)\/[a-z0-9-]+|\/legal\/[a-z0-9-]+|\/about|\/contact|\/index)\.md$/;
const HAS_EXTENSION = /\.[a-z0-9]{2,5}$/i;

/**
 * `<document>.md` for a document that is not a page: /llms.txt.md,
 * /openapi.json.md, /.well-known/api-catalog.md. An agent that learned "append
 * .md for markdown" applies it to every URL it holds, and a 404 there reads as
 * "this site has no markdown" rather than "that one is already plain text".
 */
const RESOURCE_MD =
  /^(\/(?:[a-z0-9._-]+\/)*[a-z0-9_-]+\.(?:txt|json|yaml|xml|jsonl)|\/\.well-known\/api-catalog)\.md$/i;

/**
 * Extensionless paths that vercel.json rewrites to a static file. Middleware
 * runs before rewrites, so without this a client sending Accept: *\/* (curl,
 * fetch, most agents) fell through to the markdown 404 below — the developer
 * portal and the RFC 9727 api-catalog answered browsers and nobody else.
 * Keep in step with the "rewrites" block in vercel.json.
 */
const REWRITTEN_ROUTE = /^\/(developers|docs|\.well-known\/api-catalog)$/;

const ORIGIN = "https://harshithnayaka.com";

/**
 * The API's route table, mirrored here so a bad slug can be answered with JSON
 * rather than falling through to the HTML 404 page. `scripts/build-api.mjs`
 * fails the build if either set drifts from the data.
 */
const API_COLLECTIONS = new Set(["profile", "projects", "case-studies", "faqs", "skills"]);
const PROJECT_SLUGS = new Set(["openreachout", "octo"]);
const CASE_STUDY_SLUGS = new Set(["openreachout", "octo"]);

/**
 * Answer-engine crawlers that read a page to answer a question, rather than to
 * rank it. They get markdown directly: same content, no navigation chrome, no
 * client-side rendering to guess at.
 *
 * Googlebot and Bingbot are deliberately absent. They index the HTML that
 * human visitors see, and handing them a different representation of the page
 * is the thing search engines call cloaking.
 */
/**
 * Clients that genuinely need the HTML document even though they send a
 * wildcard Accept header: search crawlers, which must see exactly what a
 * visitor sees, and link unfurlers, which read og: tags out of <head>.
 *
 * This list can be enumerated and stays still. The set of "things that are an
 * AI agent" cannot, which is why the fallback below is framed the other way
 * round — anything that did not ask for HTML and is not one of these gets the
 * markdown twin.
 */
const WANTS_HTML =
  /(Googlebot|Google-InspectionTool|Storebot-Google|Bingbot|BingPreview|Slurp|DuckDuckBot|YandexBot|Baiduspider|Sogou|Exabot|ia_archiver|Twitterbot|facebookexternalhit|LinkedInBot|Slackbot|Discordbot|TelegramBot|WhatsApp|SkypeUriPreview|redditbot|Pinterest|vkShare|embedly|Iframely|Lighthouse|Chrome-Lighthouse|PageSpeed|GTmetrix|Applebot(?!-Extended))/i;

const MARKDOWN_BOTS =
  /(GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-User|Claude-SearchBot|PerplexityBot|Perplexity-User|Google-Extended|Applebot-Extended|meta-externalagent|Meta-ExternalFetcher|DuckAssistBot|YouBot|cohere-ai|MistralAI-User|DeepSeekBot|ora-agent|ora-scan)/i;

const NOT_FOUND_MD = `# 404 — page not found

That path does not exist on this site.

## Where to look instead

- [Sitemap](${ORIGIN}/sitemap.xml): every page on this site
- [llms.txt](${ORIGIN}/llms.txt): the agent index, including what this site is and is not a good source for
- [llms-full.txt](${ORIGIN}/llms-full.txt): every case study inlined in one file
- [API](${ORIGIN}/api/llms.txt): the same content as read-only JSON
- [Home](${ORIGIN}/): selected work, capabilities and contact

Each page also serves a markdown twin at its own URL with \`/index.md\` appended,
and this site answers \`Accept: text/markdown\` and \`?mode=agent\` on any page route.
`;

/**
 * True when the client prefers markdown over HTML.
 *
 * Browsers send text/html plus a q-weighted wildcard and never name
 * text/markdown, so they fall through untouched. A bare wildcard is
 * deliberately not treated as a request for markdown: it means "anything", and
 * answering it with a raw document would hand markdown to curl, link
 * previewers and every other client that never asked.
 */
/**
 * Should this client get the markdown twin rather than the HTML document?
 *
 * Two ways to qualify. Either it asked — `Accept: text/markdown`, `?mode=agent`,
 * or a named model crawler — or it never asked for HTML in the first place.
 *
 * That second clause is the important one. Matching a list of known agent
 * user-agents meant every agent *not* on the list was handed the full 110KB
 * HTML document, which is where the truncated-page reports came from: an
 * allowlist of "things that are an AI agent" is unbounded and permanently out
 * of date. Turning it around removes the guessing — a browser always names
 * text/html in Accept, while a scripted client (requests, fetch, curl, an
 * agent's HTTP layer) sends a bare wildcard or nothing at all. The clients
 * that send a wildcard and still need real HTML are search crawlers and link
 * unfurlers, which are a finite, stable set, so those are named explicitly.
 */
export function servesMarkdown({
  accept,
  ua,
  mode,
}: {
  accept: string | null;
  ua: string | null;
  mode: string | null;
}): boolean {
  const agent = ua ?? "";
  if (prefersMarkdown(accept) || mode === "agent" || MARKDOWN_BOTS.test(agent)) {
    return true;
  }
  if (WANTS_HTML.test(agent)) return false;
  return !(accept ?? "").toLowerCase().includes("text/html");
}

function prefersMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  let markdown = -1;
  let html = -1;
  for (const part of accept.split(",")) {
    const [typeRaw, ...params] = part.trim().split(";");
    const type = typeRaw.trim().toLowerCase();
    const qParam = params.find((p) => p.trim().startsWith("q="));
    const q = qParam ? Number.parseFloat(qParam.split("=")[1]) : 1;
    if (Number.isNaN(q)) continue;
    if (type === "text/markdown") markdown = Math.max(markdown, q);
    if (type === "text/html") html = Math.max(html, q);
  }
  if (markdown < 0) return false;
  return markdown >= html;
}

function jsonError(
  status: number,
  code: string,
  message: string,
  hint: string,
): Response {
  return new Response(
    `${JSON.stringify(
      { error: { code, message, hint, documentation: `${ORIGIN}/openapi.json` } },
      null,
      2,
    )}\n`,
    {
      status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
        Link: `<${ORIGIN}/openapi.json>; rel="service-desc", <${ORIGIN}/.well-known/api-catalog>; rel="api-catalog"`,
        "X-Robots-Tag": "noindex",
      },
    },
  );
}

/** The only request body this site reads is a short question. */
const MAX_BODY = 32 * 1024;
/** Longest question that is ranked: the work grows with its length. */
const MAX_QUESTION = 2000;

/**
 * The request body as text, or null once it passes MAX_BODY. Counted while it
 * streams in, because Content-Length is only what the client claims: these
 * endpoints are public, and reading a body whole meant anyone could make the
 * function buffer and parse megabytes per call.
 */
async function readBody(request: Request): Promise<string | null> {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let out = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return out + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BODY) {
      await reader.cancel();
      return null;
    }
    out += decoder.decode(value, { stream: true });
  }
}

const PAGED = new Set(["projects", "case-studies", "faqs", "skills"]);

/**
 * One page of a list collection. Every list is small enough to serve whole,
 * so paging is opt-in: ?limit and ?cursor slice the same static file, and the
 * cursor is an opaque offset so it can become something else without
 * breaking a client that only passes it back.
 */
async function pageOf(file: string, url: URL): Promise<Response> {
  const limitParam = url.searchParams.get("limit");
  const cursorParam = url.searchParams.get("cursor");
  const limit = limitParam === null ? null : Number(limitParam);
  if (limit !== null && !(Number.isInteger(limit) && limit >= 1 && limit <= 50)) {
    return jsonError(400, "invalid_parameter", `limit must be a whole number from 1 to 50, not "${limitParam}".`, "Omit limit for the whole collection.");
  }
  let offset = 0;
  if (cursorParam !== null) {
    const decoded = (() => {
      try {
        return atob(cursorParam.replace(/-/g, "+").replace(/_/g, "/"));
      } catch {
        return "";
      }
    })();
    const m = decoded.match(/^o:(\d+)$/);
    if (!m) {
      return jsonError(400, "invalid_cursor", "cursor is not one this API issued.", "Pass next_cursor from the previous page unchanged, or omit cursor to start from the first page.");
    }
    offset = Number(m[1]);
  }
  const res = await fetch(new URL(file, url));
  if (!res.ok) return jsonError(502, "unavailable", "The collection could not be read.", "Try again shortly.");
  const list = (await res.json()) as { data: unknown[]; _links?: Record<string, unknown> };
  const size = limit ?? list.data.length;
  const data = list.data.slice(offset, offset + size);
  const end = offset + data.length;
  const hasMore = end < list.data.length;
  const nextCursor = hasMore ? btoa(`o:${end}`).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : null;
  const self = new URL(url.pathname + url.search, ORIGIN);
  const next = new URL(self);
  if (nextCursor) next.searchParams.set("cursor", nextCursor);
  return new Response(
    `${JSON.stringify(
      {
        ...list,
        count: data.length,
        total: list.data.length,
        has_more: hasMore,
        next_cursor: nextCursor,
        data,
        _links: { ...list._links, self: self.href, ...(nextCursor ? { next: next.href } : {}) },
      },
      null,
      2,
    )}\n`,
    {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
        "Access-Control-Allow-Origin": "*",
        Link: `<${ORIGIN}/openapi.json>; rel="service-desc"${nextCursor ? `, <${next.href}>; rel="next"` : ""}`,
        "X-Robots-Tag": "noindex",
      },
    },
  );
}

/** Map an extensionless API path onto the static JSON the build emitted. */
function routeApi(path: string, url: URL): Response | Promise<Response> {
  if (path === "/api") return rewrite(new URL("/api/index.json", url));
  if (path === "/api/v1") return rewrite(new URL("/api/v1/index.json", url));

  const paged = url.searchParams.has("limit") || url.searchParams.has("cursor");

  if (path === "/api/v1/case-studies" && url.searchParams.has("view")) {
    const view = url.searchParams.get("view");
    if (view === "full") {
      return paged ? pageOf("/api/v1/case-studies.full.json", url) : rewrite(new URL("/api/v1/case-studies.full.json", url));
    }
    if (view !== "summary") {
      return jsonError(
        400,
        "invalid_parameter",
        `view must be "summary" or "full", not "${view}".`,
        "Omit view for summaries, or use view=full for every case study in full.",
      );
    }
  }

  const one = path.match(/^\/api\/v1\/([a-z-]+)$/);
  if (one) {
    if (paged && PAGED.has(one[1])) return pageOf(`/api/v1/${one[1]}.json`, url);
    return API_COLLECTIONS.has(one[1])
      ? rewrite(new URL(`/api/v1/${one[1]}.json`, url))
      : jsonError(
          404,
          "unknown_collection",
          `There is no "${one[1]}" collection in v1 of this API.`,
          "GET /api/v1 lists every collection this version serves.",
        );
  }

  const item = path.match(/^\/api\/v1\/(projects|case-studies)\/([a-z0-9-]+)$/);
  if (item) {
    const [, collection, slug] = item;
    const known = collection === "projects" ? PROJECT_SLUGS : CASE_STUDY_SLUGS;
    return known.has(slug)
      ? rewrite(new URL(`/api/v1/${collection}/${slug}.json`, url))
      : jsonError(
          404,
          "not_found",
          `No ${collection.replace("-", " ")} record with the slug "${slug}".`,
          `GET /api/v1/${collection} lists every valid slug.`,
        );
  }

  if (/^\/api\/v[0-9]+/.test(path)) {
    return jsonError(
      404,
      "unknown_route",
      `${path} is not a route in this API.`,
      "GET /api/v1 lists every collection, or read /openapi.json for the full route table.",
    );
  }

  return jsonError(
    404,
    "unknown_version",
    `${path} is not a version of this API.`,
    "v1 is the only version. Start at /api for the version index.",
  );
}

// ------------------------------------------------ published answers, for /ask

/** `keywords` are matched but never shown: they let a record with no question
 *  of its own (the profile) be found by the words people ask it with. */
type Qa = { question: string; answer: string; source: string; keywords?: string };
type Study = {
  slug: string;
  title: string;
  kicker?: string;
  outcome: string;
  questions?: { q: string; a: string }[];
};

// ---- retrieval: plain term overlap weighted by rarity, over ~45 short docs.

const STOP = new Set(
  ("a an the is are was were be been being of to in on for and or with what how does do did can could would " +
    "should i you he his him me my it its this that there which who whom where when why about from by as at " +
    "into than then so if any some your yours tell know please get give show much many also just has have had me").split(" "),
);
const SYNONYM: Record<string, string> = {
  bangalore: "bengaluru",
  hiring: "hire",
  hired: "hire",
  freelancer: "freelance",
  // "page through" and "Pagination" are one idea; the stemmer cannot see it.
  pagination: "page",
  paginate: "page",
  paging: "page",
  paged: "page",
  pages: "page",
};

function terms(s: string): string[] {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => SYNONYM[w] ?? w)
    .map((w) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w));
}

function rank(query: string, docs: Qa[]): { doc: Qa; score: number }[] {
  const q = [...new Set(terms(query))];
  if (!q.length) return [];
  const indexed = docs.map((doc) => ({
    doc,
    qt: new Set(terms(`${doc.question} ${doc.keywords ?? ""}`)),
    at: new Set(terms(doc.answer)),
  }));
  const idf = (t: string) => {
    const n = indexed.filter((d) => d.qt.has(t) || d.at.has(t)).length;
    return Math.log(1 + indexed.length / (1 + n));
  };
  const weights = new Map(q.map((t) => [t, idf(t)]));
  const max = q.reduce((sum, t) => sum + 2 * weights.get(t)!, 0);
  return indexed
    .map(({ doc, qt, at }) => ({
      doc,
      score: q.reduce((s, t) => s + (qt.has(t) ? 2 : at.has(t) ? 1 : 0) * weights.get(t)!, 0) / max,
    }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

async function loadJson<T>(url: URL, path: string): Promise<T> {
  const res = await fetch(new URL(path, url));
  if (!res.ok) throw new Error(`${path} returned ${res.status}`);
  return (await res.json()) as T;
}

// Every answer the site publishes, as one retrieval corpus: the profile
// summary and questions, the FAQ, and each case study's questions.
async function publishedAnswers(url: URL, studies: Study[]): Promise<Qa[]> {
  const [faqs, profile] = await Promise.all([
    loadJson<{ data: { question: string; answer: string }[] }>(url, "/api/v1/faqs.json").then((r) => r.data),
    loadJson<{ summary?: string; questions?: { question: string; answer: string }[] }>(url, "/api/v1/profile.json"),
  ]);
  return [
    ...(profile.summary
      ? [{
          question: "About Harshith Nayaka L",
          answer: profile.summary,
          source: `${ORIGIN}/about`,
          keywords: "who current job role title position employer company works demandnxt based location city",
        }]
      : []),
    ...(profile.questions ?? []).map((f) => ({ question: f.question, answer: f.answer, source: `${ORIGIN}/about` })),
    ...faqs.map((f) => ({ question: f.question, answer: f.answer, source: `${ORIGIN}/#faq` })),
    ...studies.flatMap((s) =>
      (s.questions ?? []).map((q) => ({ question: q.q, answer: q.a, source: `${ORIGIN}/work/${s.slug}` })),
    ),
  ];
}

// ------------------------------------------------------------ NLWeb /ask
//
// GET or POST /ask: Microsoft's NLWeb protocol, list mode. The published
// answers above, ranked and returned as NLWeb results (url, name, site,
// score, description, schema_object), so a
// client that speaks NLWeb gets the site's matching published answers and
// case studies in one call.
//
// Only list mode exists. summarize and generate would need a model writing
// text, and nothing on this surface may say what the site does not; a
// request for either is answered as a list and says so in _meta.mode.
//
// JSON by default. Streaming (SSE start / result / complete, the v0.55 event
// names) when asked: streaming=true, prefer.streaming, or
// Accept: text/event-stream.

export const NLWEB_VERSION = "0.55";
const NLWEB_SITE = "harshith-nayaka-l-portfolio";

const ASK_CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

type AskItem = {
  url: string;
  name: string;
  site: string;
  score: number;
  description: string;
  schema_object: Record<string, unknown>[];
};

async function askResults(url: URL, query: string, limit: number): Promise<AskItem[]> {
  const studies = (await loadJson<{ data: (Study & { tech?: string[]; description?: string; category?: string | null })[] }>(url, "/api/v1/case-studies.full.json")).data;
  const answers = await publishedAnswers(url, studies);
  // Each case study is also a result in its own right, so "who built Octo"
  // or "an outbound product" can return the project, not only a question
  // about it.
  const projectDocs: Qa[] = studies.map((s) => ({
    question: `${s.title} ${s.category ?? ""} ${s.kicker ?? ""}`,
    answer: `${s.outcome} ${s.description ?? ""}`,
    source: `${ORIGIN}/work/${s.slug}`,
    // The stack only: words every project shares ("project", the author's
    // name) would lift them all equally and bury the one that matches.
    keywords: (s.tech ?? []).join(" "),
  }));
  const byStudy = new Map(studies.map((s) => [`${ORIGIN}/work/${s.slug}`, s]));
  return rank(query, [...projectDocs, ...answers])
    .filter((r) => r.score >= 0.15)
    .slice(0, limit)
    .map(({ doc, score }) => {
      const study = projectDocs.includes(doc) ? byStudy.get(doc.source) : undefined;
      return {
        url: doc.source,
        name: study ? study.title : doc.question,
        site: NLWEB_SITE,
        score: Number(score.toFixed(3)),
        description: study ? study.outcome : doc.answer,
        schema_object: [
          study
            ? {
                "@type": "Article",
                headline: study.title,
                description: study.outcome,
                url: doc.source,
                author: { "@type": "Person", name: "Harshith Nayaka L", url: `${ORIGIN}/` },
              }
            : {
                "@type": "Question",
                name: doc.question,
                url: doc.source,
                acceptedAnswer: { "@type": "Answer", text: doc.answer },
              },
        ],
      };
    });
}

function askJson(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", ...ASK_CORS },
  });
}

async function handleAsk(request: Request, url: URL): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { ...ASK_CORS, "Access-Control-Max-Age": "86400" } });
  }
  if (request.method !== "GET" && request.method !== "POST" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET, POST, OPTIONS", ...ASK_CORS } });
  }

  // Flat parameters (query=, streaming=, mode=) from the URL or a form or
  // JSON body, plus the v0.55 structured body: { query: { text, site },
  // prefer: { streaming, mode }, meta: { version } }.
  const p: Record<string, unknown> = Object.fromEntries(url.searchParams);
  if (request.method === "POST") {
    const type = request.headers.get("content-type") ?? "";
    const raw = await readBody(request);
    if (raw === null) {
      return askJson({ _meta: { response_type: "failure", version: NLWEB_VERSION }, error: { code: "body_too_large", message: `The limit is ${MAX_BODY} bytes.` } }, 413);
    }
    try {
      if (type.includes("application/json")) Object.assign(p, JSON.parse(raw));
      else if (type.includes("application/x-www-form-urlencoded")) Object.assign(p, Object.fromEntries(new URLSearchParams(raw)));
    } catch {
      return askJson({ _meta: { response_type: "failure", version: NLWEB_VERSION }, error: { code: "invalid_body", message: "The body is not valid JSON." } }, 400);
    }
  }
  const structured = p.query && typeof p.query === "object" ? (p.query as Record<string, unknown>) : null;
  const prefer = p.prefer && typeof p.prefer === "object" ? (p.prefer as Record<string, unknown>) : {};
  const query = String(structured ? structured.text ?? "" : p.query ?? p.q ?? "").trim().slice(0, MAX_QUESTION);
  const mode = String(prefer.mode ?? p.mode ?? "list");
  const flag = prefer.streaming ?? p.streaming;
  const streaming =
    flag === true || /^(true|1)$/i.test(String(flag ?? "")) || (request.headers.get("accept") ?? "").includes("text/event-stream");
  const limit = Math.min(20, Math.max(1, Number.parseInt(String(p.limit ?? "10"), 10) || 10));
  const queryId = String(p.query_id ?? crypto.randomUUID());

  if (!query) {
    return askJson(
      {
        _meta: { response_type: "failure", version: NLWEB_VERSION },
        error: { code: "missing_query", message: "Send the question as query, e.g. /ask?query=who+is+Harshith+Nayaka+L" },
      },
      400,
    );
  }

  const meta = { response_type: "answer", version: NLWEB_VERSION, mode: "list", site: NLWEB_SITE, ...(mode !== "list" ? { requested_mode: mode } : {}) };
  const results = await askResults(url, query, limit);
  const empty = results.length
    ? {}
    : { message: `No published answer matches. Everything the site covers is listed at ${ORIGIN}/llms.txt.` };

  if (!streaming) return askJson({ _meta: meta, query_id: queryId, query, results, ...empty });

  const event = (name: string, data: unknown) => `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`;
  const body =
    event("start", { _meta: meta, query_id: queryId, streaming: true }) +
    results.map((item, index) => event("result", { index, item })).join("") +
    event("complete", { _meta: { version: NLWEB_VERSION }, query_id: queryId, count: results.length, ...empty });
  return new Response(body, {
    headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", ...ASK_CORS },
  });
}

/**
 * Pages that left the site in December 2026, when it narrowed to OpenReachOut
 * and Octo, and where each old address goes now.
 *
 * A project with a public repository goes to that repository: it is the same
 * project, so old links (a resume, a post, another README) still land on it,
 * and Google sees a real move. Redirecting it to the homepage would be a soft
 * 404, which kept BlogSpace in Google's AI answers for months. The guides go
 * to the product that shows the same idea. Two projects have no public code,
 * so they go home. All three address forms (page, /index.md, .md) are covered.
 */
const REPO = "https://github.com/HarshithNayakaL";
export const MOVED: Record<string, string> = {
  "/work/maestro": `${REPO}/Maestro`,
  "/work/spectra": `${REPO}/spectra`,
  "/work/personal-os-mcp": `${REPO}/personal-os-mcp`,
  "/work/cannon": `${REPO}/cannon-multi-agents`,
  "/work/brandforge": `${REPO}/BrandForge`,
  "/work/nova-ai": `${REPO}/nova`,
  "/work/airtable-ai-company-briefs": `${REPO}/airtable-ai-company-briefs-n8n`,
  "/work/youtube-scraper-google-sheets": `${REPO}/youtube-scraper-google-sheets-n8n`,
  "/work/slack-weekly-report-bot": `${REPO}/slack-weekly-report-bot-n8n`,
  "/work/creative-ops-pipeline": `${ORIGIN}/`,
  "/work/brand-audit-platform": `${ORIGIN}/`,
  "/work/seo-command-center": `${ORIGIN}/`,
  "/guides/production-ready-llm-agents": `${ORIGIN}/work/openreachout`,
  "/guides/grounded-llm-answers": `${ORIGIN}/work/octo`,
  "/guides/llm-apps-without-api-keys": `${ORIGIN}/work/octo`,
  "/guides/running-llms-locally": `${ORIGIN}/work/octo`,
};

/** Case studies that were retired outright, before MOVED existed. 410 says
 *  the page is gone on purpose, the fastest way out of an index. */
const RETIRED = /^\/work\/(blogspace|ai-notes|craftconnect|replydesk)(\/index\.md|\.md)?$/;

function gone(): Response {
  const body =
    "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Removed | Harshith Nayaka L</title>" +
    "<meta name=\"robots\" content=\"noindex\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"></head>" +
    "<body style=\"font-family:system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 1rem;line-height:1.6\">" +
    "<main><h1>This project was removed</h1><p>It is no longer part of the portfolio.</p>" +
    `<p><a href="${ORIGIN}/#work">See the current work</a></p></main></body></html>`;
  return new Response(body, {
    status: 410,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Robots-Tag": "noindex",
    },
  });
}

/** The document at `path`, served as markdown: text that already is
 *  markdown as-is, anything else fenced under a heading naming its source. */
async function resourceAsMarkdown(path: string, url: URL): Promise<Response> {
  const res = await fetch(new URL(path, url));
  const headers = {
    "Content-Type": "text/markdown; charset=utf-8",
    "Cache-Control": "public, max-age=0, must-revalidate",
    Link: `<${ORIGIN}${path}>; rel="alternate"`,
    "X-Robots-Tag": "noindex",
  };
  if (!res.ok) return new Response(NOT_FOUND_MD, { status: 404, headers });
  const body = await res.text();
  if (/\.txt$/.test(path) && /^#\s/.test(body)) return new Response(body, { headers });
  const type = (res.headers.get("content-type") ?? "text/plain").split(";")[0];
  const lang = /json/.test(type) ? "json" : /yaml/.test(type) ? "yaml" : /xml/.test(type) ? "xml" : "text";
  const md = [
    `# ${path}`,
    "",
    `The markdown view of [${ORIGIN}${path}](${ORIGIN}${path}), a \`${type}\` document, unchanged below. Every page and document on this site is listed at ${ORIGIN}/llms.txt.`,
    "",
    "```" + lang,
    body.trimEnd(),
    "```",
    "",
  ].join("\n");
  return new Response(md, { headers });
}

export default function middleware(request: Request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/(.)\/$/, "$1");

  if (RETIRED.test(path)) return gone();

  // hasOwn: "/constructor" must not find a property of Object.
  const old = path.replace(/(\/index)?\.md$/, "");
  if (Object.hasOwn(MOVED, old)) {
    return new Response(null, {
      status: 301,
      headers: { Location: MOVED[old], "Cache-Control": "public, max-age=0, must-revalidate" },
    });
  }

  // The two MCP servers and the A2A agent were retired in December 2026:
  // directories listed them and competed with the site for the name. 410 tells
  // a client, and a directory's health check, that they are gone on purpose.
  if (/^\/(mcp|a2a)(\/|$)|^\/\.well-known\/(mcp(\/|\.md$|$)|agent(-card)?\.json)/.test(path)) {
    return jsonError(410, "gone", "This site no longer has an MCP server or an A2A agent.", "Read /llms.txt for the site index, or GET /api/v1 for the same content as JSON.");
  }
  if (path === "/ask") return handleAsk(request, url);

  if (request.method !== "GET" && request.method !== "HEAD") return next();

  // <route>.md -> <route>/index.md, before the extension guard below sends
  // anything with a dot straight through to the filesystem.
  // /api has no HTML page to twin; its markdown form is the API guide.
  if (path === "/api.md") return rewrite(new URL("/api/llms.txt", url));
  if (path === "/docs.md") return rewrite(new URL("/developers.md", url));

  const resourceMd = path.match(RESOURCE_MD);
  if (resourceMd) return resourceAsMarkdown(resourceMd[1], url);

  const dotMd = path.match(DOT_MD_ROUTE);
  if (dotMd && dotMd[1] !== "/index") {
    return rewrite(new URL(`${dotMd[1]}/index.md`, url));
  }

  // The API answers in JSON, including when it has nothing to answer with.
  // Its own static .json files carry an extension and pass through untouched.
  if (path === "/api" || path.startsWith("/api/")) {
    if (HAS_EXTENSION.test(path)) return next();
    return routeApi(path, url);
  }

  if (HAS_EXTENSION.test(path) || REWRITTEN_ROUTE.test(path)) return next();

  if (
    !servesMarkdown({
      accept: request.headers.get("accept"),
      ua: request.headers.get("user-agent"),
      mode: url.searchParams.get("mode"),
    })
  ) {
    return next();
  }

  if (PAGE_ROUTE.test(path)) {
    return rewrite(new URL(`${path === "/" ? "" : path}/index.md`, url));
  }

  return new Response(NOT_FOUND_MD, {
    status: 404,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      Vary: "Accept, Accept-Encoding, User-Agent",
      Link: `<${ORIGIN}/sitemap.xml>; rel="index", <${ORIGIN}/llms.txt>; rel="describedby"`,
      "X-Robots-Tag": "noindex",
    },
  });
}
