import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import "./era.css";
import { EMAIL, GITHUB, LINKEDIN, NAME, projects } from "../data/projects";
import { agentSkills } from "../data/skills";
import { faqs } from "../components/Faq";
import { experience, headlineRole, identitySentence, onGitHub, pitch, stack, stackSentence } from "../components/About";
import { tiles as capabilities } from "../components/Capabilities";
import { approach, approachLead } from "../data/approach";
import { getCaseStudy } from "../data/caseStudies";
import { statement as reliability } from "../components/Approach";
import GitHubActivity from "../components/GitHubActivity";
import HelmetGrid from "./HelmetGrid";
import Turntable from "./Turntable";
import RoamingCars from "./RoamingCars";
import MarginObjects from "./MarginObjects";
import Garage from "./Garage";
import EnquiryForm from "./EnquiryForm";
import QuoteCycle from "./QuoteCycle";
import ShotDeck from "./ShotDeck";
import Greeting from "./Greeting";
import { GitHubMark, LinkedInMark, MailMark } from "./icons";

/**
 * The era homepage. One dashed frame holds the page (palakonweb.in), the
 * hero follows sumitsharma.pro's wireframe under the helmet band, and the
 * margin is set with an object of the time (garvitsingla.in). The cars are the
 * part that is mine: they cross the page on their own, and all of them are
 * parked in a row at the bottom.
 */
const FIRST_FAQ = 4;
// The two products the site leads with, each with its own row in "Products".
const [lead, second] = projects;
const leadStudy = getCaseStudy(lead.slug)!;
const secondStudy = getCaseStudy(second.slug)!;
// Named in the hero's first line, linked to their case studies, each with
// the icon its own site uses (copied into /icons, since the CSP allows no
// other origin).
const projectIcon: Record<string, string> = {
  openreachout: "/icons/openreachout.svg",
  octo: "/icons/octo.svg",
};
const collections = [
  { label: "Products", note: "OpenReachOut and Octo", href: "#work" },
  { label: "Work with me", note: "AI products, agentic systems, software and marketing factories", href: "#capabilities" },
  { label: "How I build", note: "The steps behind both products", href: "#approach" },
  { label: "Agent skills", note: "Open source, for Claude and other agents", href: "#skills" },
  { label: "About", note: "Background, stack and questions", href: "/about" },
];

/**
 * Sections fade up as they reach the screen: the heading first (a short blur
 * clearing, sumitsharma.pro's headingReveal), then the rows in a stagger.
 * Sections already on screen when the page loads are marked shown before the
 * reveal class goes on, so nothing above the fold blinks out and back. The
 * prerendered HTML has no reveal class, so without JavaScript everything is
 * simply there.
 */
function useSectionReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sections = [...el.querySelectorAll<HTMLElement>(".era-section")];
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top < window.innerHeight * 0.92) sec.classList.add("is-in");
    }
    el.classList.add("js-reveal");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
    );
    sections.forEach((sec) => !sec.classList.contains("is-in") && io.observe(sec));
    return () => io.disconnect();
  }, [root]);
}

/** Copies the address and says so; the mailto link stays beside it for
 *  anyone whose browser blocks the clipboard. */
function CopyEmail() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1800);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <button
      type="button"
      className="era-pill"
      onClick={() => {
        navigator.clipboard?.writeText(EMAIL).then(() => setDone(true), () => (window.location.href = `mailto:${EMAIL}`));
      }}
    >
      <MailMark />
      <span aria-live="polite">{done ? "Copied" : "Copy email"}</span>
    </button>
  );
}

function useBengaluruTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(t);
  }, []);
  if (!now) return "";
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(now);
}

function Section({ id, title, aside, children }: { id: string; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-h`} id={id} className="era-section">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={`${id}-h`} className="text-[1.875rem] leading-tight tracking-tight text-ink">{title}</h2>
        {aside}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}


// Logos the site already ships in /icons; `mono` ones are black and get
// inverted in dark mode.
const stackIcon: Record<string, { src: string; mono?: boolean }> = {
  TypeScript: { src: "/icons/typescript.svg" },
  React: { src: "/icons/react.svg" },
  "Rust and WebAssembly": { src: "/icons/rust.svg", mono: true },
  "Google Gemini": { src: "/icons/googlegemini.svg" },
  "OpenAI Agents API": { src: "/icons/openai.svg", mono: true },
  "Model Context Protocol": { src: "/icons/mcp.svg", mono: true },
  Postgres: { src: "/icons/postgresql.svg" },
  Python: { src: "/icons/python.svg" },
};

// The agent tooling the work is built with, leading the stack as chips.
const tools: { label: string; src: string; mono?: boolean }[] = [
  { label: "Claude Code", src: "/icons/claudecode.svg" },
  { label: "Codex", src: "/icons/codex.svg" },
];
const stackChips = [...stack.map((s) => s.label), ...onGitHub];

export default function EraHome() {
  const time = useBengaluruTime();
  const [allFaq, setAllFaq] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useSectionReveal(root);

  return (
    <div className="era" ref={root}>
      <RoamingCars />
      <MarginObjects />

      <div className="era-frame">
        <HelmetGrid />

        {/* Hero, on sumitsharma.pro's wireframe: the helmets are the band
            across the top, then a small round photo with the greeting, name
            and role beside it, a short line naming the work, how to reach
            me, and the page's sections as rows. */}
        <section aria-labelledby="era-name" className="era-hero">
          {/* Round, as the reference has it: 88px on desktop, 60px on a phone. */}
          <figure className="era-photo">
            {/* A 360px copy, with the full photo still in the srcset: it is
                the image the structured data names. */}
            <img
              src="/profile-360.webp"
              srcSet="/profile-360.webp 360w, /profile.jpg 640w"
              sizes="(max-width: 640px) 60px, 88px"
              alt={NAME}
              width={88}
              height={88}
            />
          </figure>
          <div className="era-hero-name min-w-0">
            <Greeting />
            <h1 id="era-name" className="text-[2.1rem] leading-[1.05] tracking-tight text-ink sm:text-[2.75rem] md:text-[3.25rem]">
              {NAME}
            </h1>
            <p className="era-role mt-1 text-ink">{headlineRole}</p>
            <p className="mt-1 flex items-center gap-2 text-sm text-dim">
              <span aria-hidden className="era-mark" />
              Bengaluru, India{time ? ` · ${time}` : ""}
            </p>
          </div>
          {/* Desktop: the links as pills beside the photo. A phone says the
              same thing as a sentence below the intro instead. */}
          <ul className="era-hero-links flex flex-wrap gap-2">
            {[
              { label: "GitHub", href: GITHUB, icon: <GitHubMark /> },
              { label: "LinkedIn", href: LINKEDIN, icon: <LinkedInMark /> },
              { label: "Email", href: `mailto:${EMAIL}`, icon: <MailMark /> },
            ].map((l) => (
              <li key={l.label}>
                <a href={l.href} className="era-pill" {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer noopener" } : {})}>
                  {l.icon}
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="era-hero-intro">
          <p className="era-intro">
            I build AI products end to end, like{" "}
            {projects.map((p, k) => (
              <span key={p.slug}>
                {k > 0 && " and "}
                <Link to={`/work/${p.slug}`} className="era-chip-link">
                  <img src={projectIcon[p.slug]} alt="" width={18} height={18} className="era-chip era-chip-img" />
                  {p.title}
                </Link>
              </span>
            ))}
            .
          </p>
          <p className="era-intro mt-3">
            You can reach me on{" "}
            <a href={GITHUB} target="_blank" rel="noreferrer noopener" className="era-inline-link">GitHub</a>,{" "}
            <a href={LINKEDIN} target="_blank" rel="noreferrer noopener" className="era-inline-link">LinkedIn</a> or by{" "}
            <a href={`mailto:${EMAIL}`} className="era-inline-link">email</a>.
          </p>
          </div>

          {/* The positioning: Poppins with only "production." in the serif,
              as AGENTS.md sets the hero headline. A <p>, not a heading: the
              page's one <h1> stays the name. */}
          <div className="era-hero-pitch">
            <p className="hero-head text-balance text-[clamp(1.75rem,4vw,2.8rem)] leading-[1.14] text-ink">
              {pitch.lead} <span className="hero-serif">{pitch.serif}</span>
            </p>
            <p className="mt-5 max-w-[40em] text-[1.0625rem] leading-relaxed text-dim">{pitch.how}</p>
            <p className="mt-3 max-w-[40em] text-[max(12px,0.9375rem)] leading-relaxed text-ink">{pitch.standing}</p>
          </div>

          {/* The page's sections as rows, like the reference's Collections. */}
          <nav aria-labelledby="era-collections" className="era-collections">
            <h2 id="era-collections" className="font-sans text-[0.9375rem] font-normal text-dim">Collections</h2>
            <ul>
              {collections.map((c) => (
                <li key={c.label}>
                  {c.href.startsWith("/") ? (
                    <Link to={c.href} className="era-coll-row">
                      <span className="text-ink">{c.label}</span>
                      <span className="text-dim">{c.note}</span>
                    </Link>
                  ) : (
                    <a href={c.href} className="era-coll-row">
                      <span className="text-ink">{c.label}</span>
                      <span className="text-dim">{c.note}</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </section>

        {/* The two products, up front: OpenReachOut with its screens as a
            stack of cards, Octo with its workspace, then one line for
            everything else. */}
        <Section id="work" title="Products">
          <article>
            <ShotDeck slides={leadStudy.gallery ?? []} label={`${lead.title} screens`} decorative />
            <div className="era-lead">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-sans text-[1.25rem] font-semibold tracking-tight text-ink">
                  <Link to={`/work/${lead.slug}`} className="era-inline-link">{lead.title}</Link>
                </h3>
                <span className="era-status">
                  <span aria-hidden className="era-mark" />
                  In active development
                </span>
              </div>
              <p className="mt-1 text-base text-dim">{lead.kicker}</p>
              <p className="mt-2 text-[1.0625rem] leading-relaxed text-dim">{lead.outcome}</p>
              <ul className="era-lead-points">
                {leadStudy.howItWorks.slice(0, 4).map((h) => (
                  <li key={h.title}>{h.title}</li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link to={`/work/${lead.slug}`} className="era-pill era-pill-dark">Read the case study</Link>
              </div>
            </div>
          </article>

          <article className="era-product">
            {/* Decorative here and served from /era/, like the deck: the case
                study page has the full screenshot with its description. */}
            <Link to={`/work/${second.slug}`} className="era-product-shot" tabIndex={-1} aria-hidden>
              <img
                src={`/era${secondStudy.shot!.src}`}
                alt=""
                width={secondStudy.shot!.width}
                height={secondStudy.shot!.height}
                loading="lazy"
                decoding="async"
              />
            </Link>
            <div className="era-lead">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="font-sans text-[1.25rem] font-semibold tracking-tight text-ink">
                  <Link to={`/work/${second.slug}`} className="era-inline-link">{second.title}</Link>
                </h3>
                <span className="era-status">
                  <span aria-hidden className="era-mark" />
                  Open source
                </span>
              </div>
              <p className="mt-1 text-base text-dim">{second.kicker}</p>
              <p className="mt-2 text-[1.0625rem] leading-relaxed text-dim">{second.outcome}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link to={`/work/${second.slug}`} className="era-pill era-pill-dark">Read the case study</Link>
                {second.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer noopener" className="era-pill">
                    <GitHubMark />
                    {l.label}
                  </a>
                ))}
              </div>
            </div>
          </article>

          <p className="era-more">
            Everything else I've published is{" "}
            <a href={GITHUB} target="_blank" rel="noreferrer noopener" className="era-inline-link">on GitHub</a>.
          </p>
        </Section>

        {/* For someone deciding whether to bring me a problem: what people
            bring, the kinds of build, and how it goes. No rates, turnaround or
            availability promises (AGENTS.md: no commitments the owner has not
            made). The id is the nav's target. */}
        <Section id="capabilities" title="Work with me">
          <p className="text-[1.0625rem] leading-relaxed text-ink">
            I work as a technical partner. You bring the product you want to exist, for your own business or for
            your client, and I build it end to end.
          </p>
          <ul className="era-caps">
            {capabilities.map((c) => (
              <li key={c.title}>
                <h3 className="font-sans text-base font-semibold text-ink">
                  <Link to={`/services/${c.slug}`} className="era-inline-link">{c.title}</Link>
                </h3>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-dim">{c.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[0.9375rem] leading-relaxed text-dim">
            How it goes: you describe how things run today and what a good result looks like. I tell you how I'd
            structure it and which parts are most likely to break, then build it and hand it over with the source,
            the tests and the reasoning. {reliability}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href="#contact" className="era-pill era-pill-dark">Start a conversation</a>
            <a href="#approach" className="era-pill">See how I build</a>
          </div>
        </Section>

        <Section id="about" title="About">
          <div className="space-y-4 text-[1.0625rem] leading-relaxed text-dim">
            <p className="text-ink">{identitySentence}</p>
            <p>
              At DemandNXT I was promoted to AI Engineer, and I now lead AI engineering: AI work across the
              company's six B2B brands runs through me, from the agents and pipelines to how they ship.
            </p>
            <p>
              On my own time I build products, and that's where I'm heading: product engineering, deciding what's
              worth building and who it's for as well as building it. OpenReachOut and Octo are both solo builds,
              from the idea to the interface.
            </p>
            <p>
              The part I care about most is the gap between a good demo and something people can rely on. Client
              projects belong to the businesses I built them for, so they aren't shown here; the work on this page
              is my own.
            </p>
          </div>
          <Turntable />
        </Section>

        {/* The method, each step proved by named case studies. */}
        <Section id="approach" title="How I build">
          <p className="text-[1.0625rem] leading-relaxed text-ink">{approachLead}</p>
          <ol className="era-box era-steps">
            {approach.map((st, i) => (
              <li key={st.title}>
                <span aria-hidden className="era-step-n">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-sans text-base font-semibold text-ink">{st.title}</h3>
                  <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-dim">{st.body}</p>
                  <p className="mt-2 text-[max(12px,0.8125rem)] text-dim">
                    From{" "}
                    {st.from.map((sl, k) => (
                      <span key={sl}>
                        {k > 0 && (k === st.from.length - 1 ? " and " : ", ")}
                        <Link to={`/work/${sl}`} className="era-inline-link">{getCaseStudy(sl)?.title}</Link>
                      </span>
                    ))}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="experience" title="Experience">
          <ol className="era-box era-rows">
            {experience.map((e) => (
              <li key={e.title}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-sans text-base font-semibold text-ink">{e.title}</h3>
                  <span className="text-sm text-dim">{e.when}</span>
                </div>
                <p className="text-sm text-dim">{e.org}</p>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-dim">{e.note}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="stack" title="Stack">
          <p className="mb-4 text-[0.9375rem] leading-relaxed text-dim">{stackSentence}</p>
          <ul className="era-chips">
            {tools.map((t) => (
              <li key={t.label}>
                <img src={t.src} alt="" width={16} height={16} loading="lazy" decoding="async" className={t.mono ? "icon-mono" : undefined} />
                {t.label}
              </li>
            ))}
            {stackChips.map((label) => {
              const icon = stackIcon[label];
              return (
                <li key={label}>
                  {icon && <img src={icon.src} alt="" width={16} height={16} loading="lazy" decoding="async" className={icon.mono ? "icon-mono" : undefined} />}
                  {label}
                </li>
              );
            })}
          </ul>
        </Section>

        <Section id="skills" title="Agent skills">
          <ul className="era-box era-rows">
            {agentSkills.map((s) => (
              <li key={s.name}>
                <h3 className="font-sans text-base font-semibold text-ink">
                  {s.repo ? (
                    <a href={s.repo} target="_blank" rel="noreferrer noopener" className="era-inline-link">{s.name}</a>
                  ) : (
                    s.name
                  )}
                </h3>
                <p className="mt-1 text-[0.9375rem] leading-relaxed text-dim">{s.tagline}</p>
                {s.listings?.map((l) => (
                  <p key={l.href} className="mt-1 text-[max(12px,0.8125rem)] text-dim">
                    Also on{" "}
                    <a href={l.href} target="_blank" rel="noreferrer noopener" className="era-inline-link">{l.label}</a>
                  </p>
                ))}
              </li>
            ))}
          </ul>
        </Section>

        <Section id="github" title="GitHub activity">
          <div className="era-box era-gh">
            <GitHubActivity />
          </div>
        </Section>

        {/* Visible text for the FAQPage schema. */}
        <Section id="faq" title="Questions">
          <div className={`era-box era-faq ${allFaq ? "" : "is-collapsed"}`}>
            {faqs.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>
                  <span>{f.q}</span>
                  <span aria-hidden className="era-faq-plus" />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          {faqs.length > FIRST_FAQ && (
            <div className="mt-6 flex justify-center">
              <button type="button" className="era-pill" aria-expanded={allFaq} onClick={() => setAllFaq((v) => !v)}>
                {allFaq ? "Show fewer" : `Show all ${faqs.length} questions`}
              </button>
            </div>
          )}
        </Section>
      </div>

      {/* The close, outside the frame. */}
      <section aria-labelledby="contact-h" id="contact" className="era-close">
        <QuoteCycle />
        <h2 id="contact-h" className="mt-12 text-[2rem] leading-tight text-ink">Have something in mind?</h2>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <CopyEmail />
          <a href={LINKEDIN} target="_blank" rel="noreferrer noopener" className="era-pill"><LinkedInMark />LinkedIn</a>
          <a href={GITHUB} target="_blank" rel="noreferrer noopener" className="era-pill"><GitHubMark />GitHub</a>
        </div>
        <p className="mt-4 text-base text-dim">
          Send a couple of lines, or email{" "}
          <a href={`mailto:${EMAIL}`} className="font-medium text-ink underline underline-offset-2">
            {EMAIL}
          </a>
          .
        </p>
        <EnquiryForm />
      </section>

      <Garage />
    </div>
  );
}
