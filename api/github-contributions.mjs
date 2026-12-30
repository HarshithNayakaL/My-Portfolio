import { fetchContributions } from "./_contributions.mjs";

/**
 * Live data for the contribution graph, served at /data/github-contributions.json
 * through a rewrite in vercel.json. It used to be a file written at build time,
 * which froze the graph on the day of the last deploy: a week without a deploy
 * was a week of commits the graph never showed.
 *
 * The CDN holds a response for an hour and serves the stale copy for up to a
 * day while it refetches in the background, so the upstream API sees about one
 * request an hour, and the visitor's browser still talks only to this origin.
 * Browsers always revalidate, so nobody keeps yesterday's graph in their cache.
 *
 * On an upstream failure this answers 502 and is not cached. The page never
 * waits on this endpoint: it draws the snapshot the build wrote first and
 * switches to this data only when it arrives.
 */
// The CDN keys its cache on the full URL, so ?x=1, ?x=2 ... each reached the
// function and the upstream API. One result per instance answers them all, and
// a failure is remembered briefly so an outage isn't retried on every hit.
const FRESH_MS = 10 * 60_000;
const RETRY_MS = 60_000;
let cached = null;
let expires = 0;

function contributions() {
  if (!cached || Date.now() > expires) {
    expires = Date.now() + FRESH_MS;
    // Short: the page no longer waits for this (it draws the build-time
    // snapshot first), so a slow upstream only costs function time.
    cached = fetchContributions(undefined, 4_000);
    cached.catch(() => {
      expires = Date.now() + RETRY_MS;
    });
  }
  return cached;
}

export default {
  async fetch() {
    try {
      const data = await contributions();
      return Response.json(data, {
        headers: {
          "Cache-Control": "public, max-age=0, must-revalidate",
          "Vercel-CDN-Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        },
      });
    } catch (err) {
      // Logged, not returned: what went wrong upstream is nobody else's business.
      console.error("github-contributions:", err);
      return Response.json(
        { error: "upstream_unavailable" },
        { status: 502, headers: { "Cache-Control": "no-store" } },
      );
    }
  },
};
