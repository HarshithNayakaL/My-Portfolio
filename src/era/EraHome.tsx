import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import "./era.css";
import { EMAIL, GITHUB, LINKEDIN, NAME, projects } from "../data/projects";
import { agentSkills } from "../data/skills";
import { guides } from "../data/guides";
import { faqs } from "../components/Faq";
import { experience, headlineRole, identitySentence, pitch, stack, stackSentence } from "../components/About";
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
import WorkGrid from "./WorkGrid";
import WorkList from "./WorkList";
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
// Every frame in the grid is the same height now, so the studies keep their
// data order: the order the site, the API and the agents all use.
const studies = projects.filter((p) => p.hasCaseStudy);
const FIRST = 6;
const FIRST_FAQ = 3;
// The lead project gets its own section with a slideshow of its screens.
const lead = projects[0];
const leadStudy = getCaseStudy(lead.slug)!;
// Named in the hero's first line, linked to their case studies, each with
// the icon its own site uses (copied into /icons, since the CSP allows no
// other origin). Maestro's site has none, so it keeps a lettered square.
const projectIcon: Record<string, string> = {
  openreachout: "/icons/openreachout.svg",
  octo: "/icons/octo.svg",
};
// Named in the hero's first line, linked to their case studies.
const featured = ["openreachout", "octo", "maestro"].map((s) => projects.find((p) => p.slug === s)!);
const collections = [
  { label: "Now building", note: "OpenReachOut, the largest build", href: "#now" },
  { label: "Work with me", note: "AI automations, agents and apps", href: "#capabilities" },
  { label: "How I build", note: "Six steps, each from real work", href: "#approach" },
  { label: "Work", note: `${projects.filter((p) => p.hasCaseStudy).length} case studies`, href: "#work" },
  { label: "Guides", note: "Patterns the projects share", href: "#guides" },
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
function useSectionReveal(root: React.RefObject<HTMLElement>) {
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

type View = "grid" | "list";
function useWorkView(): [View, (v: View) => void] {
  const [view, setView] = useState<View>("grid");
  useEffect(() => {
    try {
      const v = localStorage.getItem("work-view");
      if (v === "list" || v === "grid") setView(v);
    } catch {
      /* private mode: the default is fine */
    }
  }, []);
  const set = (v: View) => {
    setView(v);
    try {
      localStorage.setItem("work-view", v);
    } catch {
      /* ignore */
    }
  };
  return [view, set];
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
  Python: { src: "/icons/python.svg" },
  TypeScript: { src: "/icons/typescript.svg" },
  React: { src: "/icons/react.svg" },
  "Node.js": { src: "/icons/nodedotjs.svg" },
  n8n: { src: "/icons/n8n.svg" },
  "Google Gemini": { src: "/icons/googlegemini.svg" },
  OpenAI: { src: "/icons/openai.svg", mono: true },
  "PostgreSQL with pgvector": { src: "/icons/postgresql.svg" },
};

// The agent tooling the work is built with, leading the stack as chips.
// The Model Context Protocol is moved up from the stack list rather than
// listed twice.
const tools: { label: string; src: string; mono?: boolean }[] = [
  { label: "Claude Code", src: "/icons/claudecode.svg" },
  { label: "Codex", src: "/icons/codex.svg" },
  { label: "OpenAI Agents API", src: "/icons/openai.svg", mono: true },
  { label: "Model Context Protocol", src: "/icons/mcp.svg", mono: true },
];
const restOfStack = stack.filter((s) => s.label !== "the Model Context Protocol");

export default function EraHome() {
  const time = useBengaluruTime();
  const [allWork, setAllWork] = useState(false);
  const [allFaq, setAllFaq] = useState(false);
  const [view, setView] = useWorkView();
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
            I build AI products from zero to one, like{" "}
            {featured.map((p, k) => (
              <span key={p.slug}>
                {k > 0 && (k === featured.length - 1 ? " and " : ", ")}
                <Link to={`/work/${p.slug}`} className="era-chip-link">
                  {projectIcon[p.slug] ? (
                    <img src={projectIcon[p.slug]} alt="" width={18} height={18} className="era-chip era-chip-img" />
                  ) : (
                    <span aria-hidden className="era-chip" data-k={k}>{p.title[0]}</span>
                  )}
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

        {/* The lead project, with its screens as a stack of cards. */}
        <Section
          id="now"
          title="Now building"
          aside={
            <span className="era-status">
              <span aria-hidden className="era-mark" />
              Live, first iteration
            </span>
          }
        >
          <ShotDeck slides={leadStudy.gallery ?? []} label={`${lead.title} screens`} decorative />
          <div className="era-lead">
            <h3 className="font-sans text-[1.25rem] font-semibold tracking-tight text-ink">
              <Link to={`/work/${lead.slug}`} className="era-inline-link">{lead.title}</Link>
              <span className="ml-2 text-base font-normal text-dim">{lead.kicker}</span>
            </h3>
            <p className="mt-2 text-[1.0625rem] leading-relaxed text-dim">{lead.outcome}</p>
            <ul className="era-lead-points">
              {leadStudy.howItWorks.slice(0, 4).map((h) => (
                <li key={h.title}>{h.title}</li>
              ))}
            </ul>
            <p className="mt-4 text-[0.9375rem] leading-relaxed text-dim">
              Newly added: LinkedIn lookup, which turns one profile link into the person, their posts and
              company news and three openers that each name the post they build on; phone lookup with a live
              line check; Crunchbase company profiles; a call-by-call timeline with real costs for every run;
              and Google sign-in. One Rust rules core runs as WebAssembly in a Cloudflare Worker, and the work
              continues.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to={`/work/${lead.slug}`} className="era-pill era-pill-dark">Read the case study</Link>
              {lead.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer noopener" className="era-pill">
                  {l.label === "GitHub" ? <GitHubMark /> : null}
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        </Section>

        {/* For someone deciding whether to bring me a problem: what people
            bring, the kinds of build, and how it goes. No rates, turnaround or
            availability promises (AGENTS.md: no commitments the owner has not
            made). The id is the nav's target. */}
        <Section id="capabilities" title="Work with me">
          <p className="text-[1.0625rem] leading-relaxed text-ink">
            Bring me the AI work you need done: a process that should run itself, a product or agent that needs
            building, a site that needs moving, or an AI feature that isn't behaving. I've done this for clients
            alongside DemandNXT; their projects stay private, and the public work on this page is built to the
            same standard.
          </p>
          <ul className="era-caps">
            {capabilities.map((c) => (
              <li key={c.title}>
                <h3 className="font-sans text-base font-semibold text-ink">{c.title}</h3>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-dim">{c.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[0.9375rem] leading-relaxed text-dim">
            How it goes: you describe how the work runs today and what a good result looks like. I tell you how
            I'd structure it and which parts are most likely to break, then build it in the open and hand it over
            with the source, the tests and the reasoning. {reliability}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href="#contact" className="era-pill era-pill-dark">Start a conversation</a>
            <a href="#approach" className="era-pill">See how I build</a>
          </div>
        </Section>

        <Section id="about" title="About">
          <div className="space-y-4 text-[1.0625rem] leading-relaxed text-dim">
            <p className="text-ink">{identitySentence}</p>
            {/* The live About copy, kept close to word for word: these are
                the passages answer engines already quote. The migration line
                names DemandNXT's site because "the company website" was read
                by Google AI Mode as this portfolio moving to Astro. */}
            <p>
              At DemandNXT I was promoted from AI Workflow Engineer to AI Engineer, and I now lead AI
              engineering: AI work across the company's six B2B brands runs through me, from the agents and
              pipelines to how they ship. I'm also leading the migration of DemandNXT's own website off legacy
              WordPress onto a codebase built with Astro, with CloudCannon and Payload CMS for the team's
              editing.
            </p>
            <p>
              Alongside DemandNXT I work with clients on AI automations, agents and apps. Those projects belong
              to the businesses they were built for, so they aren't shown here; the public work on this page is
              my own, built to the same standard.
            </p>
            {/* Octo leads, with what it actually does under load. AI Mode,
                reading only the old line naming Octo and Maestro side by side,
                priced the owner as a junior; it changed its answer once it had
                read Octo's validation and security records. Every clause here
                is in that repo's README, VALIDATION.md or SECURITY.md. */}
            <p>
              In practice that means the model, the backend, and the interface around it. My largest build is
              OpenReachOut, an agentic outreach product on one Rust core that runs on Cloudflare Workers and as
              a local app. My main live work is Octo, a live, open-source multi-agent research workspace on the OpenAI Agents API. It opens
              every page a report cites to check the claim, fetches only public addresses and checks again after
              every redirect, and takes questions by voice over Gemini Live. It never decodes Brotli from an
              untrusted server, so the October 2026 Node.js decoder vulnerability can't reach it even on an
              unpatched runtime.
            </p>
            <p>
              What I care about is the unglamorous part: making AI systems behave the same way on the hundredth
              run as the first. That gap, between a demo and something a business can lean on, is most of the
              job, and it's the part I'm good at.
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

        <Section
          id="work"
          title="Work"
          aside={
            <div className="era-seg" role="group" aria-label="Show the work as">
              <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>Grid</button>
              <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>List</button>
            </div>
          }
        >
          <p className="mb-5 text-sm text-dim">{studies.length} case studies, the strongest first.</p>
          {view === "list" ? <WorkList items={studies} /> : <WorkGrid items={studies} collapsed={!allWork} />}
          {view === "grid" && studies.length > FIRST && (
            <div className="mt-6 flex justify-center">
              <button type="button" className="era-pill" aria-expanded={allWork} onClick={() => setAllWork((v) => !v)}>
                {allWork ? "Show fewer" : `Show all ${studies.length}`}
              </button>
            </div>
          )}
        </Section>

        {/* The case studies' shared patterns, written up by question: the
            shape answer engines quote for "how do I" searches. */}
        <Section id="guides" title="Guides">
          <ul className="era-box era-rows">
            {guides.map((g) => (
              <li key={g.slug}>
                <h3 className="font-sans text-base font-semibold text-ink">
                  <Link to={`/guides/${g.slug}`} className="era-inline-link">{g.title}</Link>
                </h3>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-dim">{g.metaDescription}</p>
              </li>
            ))}
          </ul>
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
            {restOfStack.map((s) => {
              const icon = stackIcon[s.label];
              return (
                <li key={s.label}>
                  {icon && <img src={icon.src} alt="" width={16} height={16} loading="lazy" decoding="async" className={icon.mono ? "icon-mono" : undefined} />}
                  {s.label}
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
