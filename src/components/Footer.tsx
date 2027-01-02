import { useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { scrollToSection } from "../lib/scrollToSection";
import { EMAIL, LINKEDIN, GITHUB, NAME, SITE_REPO, projects } from "../data/projects";
// Titles and slugs only: services.ts holds five pages of text, and the footer
// is in the first bundle.
import { tiles as services } from "./Capabilities";
import { headlineRole } from "./About";
import { contentDate } from "../lib/contentDate";
import RossiRide from "../era/RossiRide";

// A fixed zone, so the server render and the browser print the same day. India,
// where the owner is: in UTC a change made on 1 January showed 31 December.
const updatedFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

const nav = [
  { id: "work", label: "Work" },
  { id: "capabilities", label: "Work with me" },
  { id: "skills", label: "Agent Skills" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

const legal = [
  // The entity pages sit here rather than in the bar: the bar's About and
  // Contact scroll the homepage, which is the right behaviour for a reader and
  // no use to a crawler, which needs a URL it can follow and cite.
  { to: "/about", label: "About Harshith" },
  { to: "/contact", label: "Contact" },
  { to: "/legal/privacy", label: "Privacy Policy" },
  { to: "/legal/terms", label: "Terms of Use" },
  { to: "/legal/cookies", label: "Cookie Policy" },
];

/**
 * The agent-facing surface, linked from the page rather than only from
 * robots.txt and llms.txt. An agent that lands on the homepage can find the
 * JSON API and its OpenAPI description without guessing at /api or /docs, and
 * a person curious about how the site is built can read the same things.
 */
const forAgents = [
  { href: "/developers", label: "Developer portal" },
  { href: "/api", label: "JSON API" },
  { href: "/openapi.json", label: "OpenAPI 3.1" },
  { href: "/llms.txt", label: "llms.txt" },
  { href: "/agents.md", label: "Agent guide" },
];

const connect = [
  { href: `mailto:${EMAIL}`, label: "Email", ext: false },
  { href: LINKEDIN, label: "LinkedIn", ext: true },
  { href: GITHUB, label: "GitHub", ext: true },
  // Agent-readiness scanners look for a public repo with AGENTS.md;
  // nothing on the site pointed at it, so none found one.
  { href: SITE_REPO, label: "Site source", ext: true },
];

export default function Footer() {
  const year = new Date().getFullYear();
  const { pathname } = useLocation();
  // The twin of the page being read, not always the homepage's.
  const twin = `${pathname.replace(/\/$/, "")}/index.md`;
  const navigate = useNavigate();

  const goTo = useCallback(
    (id: string) => {
      if (pathname === "/") scrollToSection(id);
      else {
        navigate("/");
        window.setTimeout(() => scrollToSection(id), 150);
      }
    },
    [pathname, navigate],
  );

  const col = "flex flex-col gap-3";
  const head =
    "text-[max(12px,0.8125rem)] font-semibold text-faint";
  const link = "footer-link";

  return (
    <footer className="relative border-t border-line bg-surface/30">
      <div className="shell pt-14 pb-24 md:pt-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.25fr_repeat(5,1fr)] lg:gap-10">
          {/* Brand */}
          <div className="max-w-xs">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-base font-semibold text-ink transition-colors hover:text-accent-ink"
            >
              <span className="h-2.5 w-2.5 rounded-[2px] bg-accent" aria-hidden />
              {NAME}
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-dim">
              {headlineRole} at DemandNXT, and technical partner for AI
              products, agentic systems, and software and
              marketing factories.
            </p>
          </div>

          <nav className={col} aria-label="Sections">
            <p className={head}>Navigate</p>
            {nav.map((n) => (
              <button key={n.id} onClick={() => goTo(n.id)} className={link}>
                {n.label}
              </button>
            ))}
            {/* Real links, unlike the buttons above: every page should lead a
                reader, and a crawler, to both products. */}
            {projects.map((p) => (
              <Link key={p.slug} to={`/work/${p.slug}`} className={link}>
                {p.title}
              </Link>
            ))}
          </nav>

          <nav className={col} aria-label="Services">
            <p className={head}>Services</p>
            {services.map((s) => (
              <Link key={s.slug} to={`/services/${s.slug}`} className={link}>
                {s.title}
              </Link>
            ))}
          </nav>

          <nav className={col} aria-label="Legal">
            <p className={head}>Legal</p>
            {legal.map((l) => (
              <Link key={l.to} to={l.to} className={link}>
                {l.label}
              </Link>
            ))}
          </nav>

          <nav className={col} aria-label="For agents">
            <p className={head}>For agents</p>
            {forAgents.map((a) => (
              <a key={a.href} href={a.href} className={link}>
                {a.label}
              </a>
            ))}
            <a href={twin} className={link}>
              This page as markdown
            </a>
          </nav>

          <nav className={col} aria-label="Connect">
            <p className={head}>Connect</p>
            {connect.map((c) => (
              <a
                key={c.label}
                href={c.href}
                {...(c.ext
                  ? { target: "_blank", rel: "noreferrer noopener" }
                  : {})}
                className={link}
              >
                {c.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          {/* The page's last real content change: the same value as its
              dateModified, sitemap lastmod and markdown twin, shown because an
              undated page reads as stale to a person and to an answer engine. */}
          <p className="text-[max(12px,0.8125rem)] font-medium text-faint">
            © {year} {NAME}. All rights reserved. · Last updated{" "}
            <time dateTime={contentDate(pathname)}>{updatedFormat.format(new Date(contentDate(pathname)))}</time>
          </p>
          <p className="text-[max(12px,0.8125rem)] text-faint">
            Reliability is the feature.
          </p>
        </div>
      </div>
      {/* Rossi rides the bottom edge of every page. */}
      <RossiRide />
    </footer>
  );
}
