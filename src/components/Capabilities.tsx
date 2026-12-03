import type { CSSProperties } from "react";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";
import { useTilt } from "../lib/useTilt";
import { useInView } from "../lib/useInView";

type Tile = {
  title: string;
  body: string;
  span: string;
  feature?: boolean; // wider tiles get the tinted treatment
};

/** Exported for the era homepage, which lists the same six. The titles are
 *  also the Person schema's knowsAbout (index.html), which check-site.mjs
 *  requires to be visible on the page. */
export const tiles: Tile[] = [
  {
    title: "AI products, zero to one",
    body: "A product taken from a blank repo to something people use: the model, the backend, the interface and the deploy. OpenReachOut and Octo were each built this way by one engineer.",
    span: "lg:col-span-2",
    feature: true,
  },
  {
    title: "Agents and orchestration",
    body: "Tool-using agents with a director, specialists and a verifier, where every handoff is typed and checked before the next step runs.",
    span: "lg:col-span-1",
  },
  {
    title: "Evals and LLM-as-a-judge",
    body: "Judges from a different model family, deterministic checks wherever a rule can decide, and test suites that run with no API keys.",
    span: "lg:col-span-1",
  },
  {
    title: "RAG and retrieval",
    body: "Retrieval scoped in the database query rather than the prompt, with the chunks an answer used shown beside it.",
    span: "lg:col-span-1",
  },
  {
    title: "Web apps, backends and migrations",
    body: "React, Next.js, FastAPI, Node and Rust backends on Postgres, SQLite or Cloudflare, and moving a legacy WordPress site to Astro with a CMS the team can edit.",
    span: "lg:col-span-2",
    feature: true,
  },
  {
    title: "Workflow automation",
    body: "n8n and API workflows with QA gates, idempotent writes and error alerts, run on real accounts rather than demo data.",
    span: "lg:col-span-1",
  },
];

function TileCard({ tile, index }: { tile: Tile; index: number }) {
  const { ref: viewRef, inView } = useInView<HTMLDivElement>();
  const { ref, onMouseMove, onMouseLeave } = useTilt(6);
  return (
    <div
      ref={viewRef}
      className={`reveal ${inView ? "is-in" : ""} ${tile.span} [perspective:1100px]`}
      style={{ "--delay": `${(index % 3) * 0.08}s` } as CSSProperties}
    >
      <article
        ref={ref}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        style={{ transformStyle: "preserve-3d" }}
        className="group glass-card spotlight relative flex h-full min-h-[200px] flex-col justify-start overflow-hidden rounded-[var(--radius-lg)] p-6 active:scale-[0.99]"
      >
        <div className="relative" style={{ transform: "translateZ(20px)" }}>
          <h3 className="text-2xl tracking-tight text-ink transition-colors duration-500 group-hover:text-accent-ink">
            {tile.title}
          </h3>
          <p className="mt-2 max-w-md text-[0.9375rem] leading-relaxed text-dim">
            {tile.body}
          </p>
        </div>
      </article>
    </div>
  );
}

export default function Capabilities() {
  return (
    <section id="capabilities" className="scroll-mt-28 border-t border-line bg-surface/20">
      <div className="shell py-20 md:py-28">
        <Reveal>
          <SectionHeading
            title="What I can do for you"
            intro="Framed as what it does for your business, not a list of tech badges. Ordered by what matters most."
          />
        </Reveal>

        <div className="mt-14 grid auto-rows-[minmax(200px,auto)] grid-flow-dense grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {tiles.map((t, i) => (
            <TileCard key={t.title} tile={t} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
