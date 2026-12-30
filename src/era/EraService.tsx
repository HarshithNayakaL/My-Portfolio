import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { getService, services } from "../data/services";
import { getCaseStudy } from "../data/caseStudies";
import { EMAIL, NAME, SITE_REPO } from "../data/projects";
import { headlineRole } from "../components/About";
import SystemFigure from "../components/SystemFigure";
import { Arrow } from "./icons";

/**
 * A service page, in the case study's railed column (case.css), so the two
 * read as one site. The order is a buyer's: what it is, whether it is for
 * them, how it is done and proved, what they get, then their questions.
 */
function Row({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className="cs-row">
      <div className={`cs-cell ${className}`}>{children}</div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Row>
      <section>
        <h2 className="text-[1.625rem] leading-tight tracking-tight text-ink">{title}</h2>
        <div className="mt-4">{children}</div>
      </section>
    </Row>
  );
}

const Points = ({ items }: { items: string[] }) => (
  <ul className="era-lead-points sv-points">
    {items.map((t) => <li key={t}>{t}</li>)}
  </ul>
);

export default function EraService() {
  const { slug } = useParams();
  const service = slug ? getService(slug) : undefined;

  if (!service) {
    return (
      <div className="cs">
        <Row className="cs-missing">
          <h1 className="text-[2rem] leading-tight text-ink">That page isn't here.</h1>
          <Link to="/#capabilities" className="mt-5 inline-block text-sm text-ink underline underline-offset-4">See how I work with you</Link>
        </Row>
      </div>
    );
  }

  const others = services.filter((s) => s.slug !== service.slug);

  return (
    <article className="cs">
      <Row className="cs-head sv-head">
        <Link to="/#capabilities" className="cs-back" aria-label="Back to Work with me">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
        </Link>
        <div className="min-w-0">
          <h1 className="text-[2.25rem] leading-[1.05] tracking-tight text-ink">{service.title}</h1>
          <nav aria-label="Breadcrumb" className="mt-2 text-[max(12px,0.8125rem)] text-dim">
            <Link to="/#capabilities" className="hover:text-ink">Work with me</Link>
            <span aria-hidden> / </span>
            <span className="text-ink">{service.title}</span>
          </nav>
        </div>
      </Row>

      <Row>
        <p className="text-[1.125rem] leading-relaxed text-ink">{service.lead}</p>
        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[max(12px,0.8125rem)] text-dim">
          <span>By</span>
          <Link to="/about" rel="author" className="font-semibold text-ink underline underline-offset-4">{NAME}</Link>
          <span aria-hidden>·</span>
          <span>{headlineRole}, Bengaluru, India</span>
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/#contact" className="cs-btn cs-btn-dark">Start a conversation <Arrow /></Link>
          <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(service.title)}`} className="cs-btn">Email me</a>
        </div>
      </Row>

      <Block title="When to bring me in"><Points items={service.when} /></Block>

      {service.stages && (
        <Row>
          <figure className="m-0">
            <div className="cs-figure">
              <div className="mx-auto hidden max-w-[400px] sm:block">
                <SystemFigure stages={service.stages} layout="stacked" details canvas={400} />
              </div>
              <div className="mx-auto max-w-[340px] sm:hidden">
                <SystemFigure stages={service.stages} layout="stacked" details />
              </div>
            </div>
            <ol className="sr-only">
              {service.stages.map((st) => (
                <li key={st.title}>{st.title}: {st.nodes.map((n) => `${n.label} (${n.detail})`).join("; ")}</li>
              ))}
            </ol>
            <figcaption className="mt-3 text-[max(12px,0.8125rem)] text-dim">{service.stagesCaption}</figcaption>
          </figure>
        </Row>
      )}

      {service.sections.map((s) => (
        <Block key={s.h} title={s.h}>
          <div className="cs-prose">{s.p.map((p) => <p key={p}>{p}</p>)}</div>
        </Block>
      ))}

      <Row>
        {service.shot && (
          <figure className="m-0 mb-6">
            <div className="cs-shot">
              <img
                src={service.shot.src}
                srcSet={`${service.shot.small} 640w, ${service.shot.src} 1600w`}
                sizes="(min-width: 760px) 680px, calc(100vw - 3rem)"
                width={1600}
                height={1000}
                alt={service.shot.alt}
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption className="mt-3 text-[max(12px,0.8125rem)] text-dim">{service.shot.caption}</figcaption>
          </figure>
        )}
        <h2 className="text-[1.625rem] leading-tight tracking-tight text-ink">See the work behind this</h2>
        <ul className="mt-4 flex flex-col gap-3 text-[0.9375rem] leading-relaxed text-dim">
          {service.from.map((sl) => {
            const cs = getCaseStudy(sl)!;
            return (
              <li key={sl}>
                <Link to={`/work/${sl}`} className="era-inline-link font-semibold">{cs.title}</Link>: {cs.metaDescription}
              </li>
            );
          })}
          {service.slug === "software-factories" && (
            <li>
              <a href={SITE_REPO} target="_blank" rel="noreferrer noopener" className="era-inline-link font-semibold">This site's repository</a>: the rules file is AGENTS.md, and the checks run at the end of every build.
            </li>
          )}
        </ul>
      </Row>

      <Block title="What you get"><Points items={service.get} /></Block>

      <Block title="How it goes">
        <div className="cs-prose">
          <p>
            You tell me how things run today and what a good result looks like. I tell you how I'd structure it and
            which parts are most likely to break. Then I build it, and hand it over with the source, the tests and the
            reasoning. There's no price list here, because the price depends on what needs building.
          </p>
        </div>
      </Block>

      <Block title="Questions people ask">
        <div className="cs-faq">
          {service.questions.map((q, k) => (
            <details key={q.q} open={k === 0}>
              <summary>
                <span>{q.q}</span>
                <span aria-hidden className="cs-plus" />
              </summary>
              <p>{q.a}</p>
            </details>
          ))}
        </div>
      </Block>

      <Row>
        <h2 className="text-[1.625rem] leading-tight tracking-tight text-ink">Tell me what you want to exist</h2>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-dim">A couple of lines is enough to start.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/#contact" className="cs-btn cs-btn-dark">Start a conversation <Arrow /></Link>
          <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(service.title)}`} className="cs-btn">Email me</a>
        </div>
      </Row>

      <div className="cs-row">
        <nav aria-label="Other services" className="cs-cell cs-nav">
          {others.map((s) => (
            <Link key={s.slug} to={`/services/${s.slug}`}>
              <span className="block font-display text-xl text-ink">{s.title}</span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="cs-row cs-row-end" aria-hidden><div className="cs-cell" /></div>
    </article>
  );
}
