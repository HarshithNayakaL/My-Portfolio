import { useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { scrollToSection } from "../lib/scrollToSection";
import ThemeToggle from "./ThemeToggle";

/**
 * `from` is the width at which a link earns its place in the bar. The pill is
 * a fixed-height stadium with `overflow: hidden` and a circular control pinned
 * to its right end, so a row that does not fit is cut off rather than wrapped.
 *
 * Only Work with me drops now, below the width where the bar can't carry it;
 * its section is one scroll below the hero anyway. Everything else is carried at every size by
 * scaling the type and padding down instead — see `.nav-pill .nav-link` in
 * index.css for the measurements.
 */
const sections = [
  { id: "work", label: "Work", from: "" },
  { id: "capabilities", label: "Work with me", from: "hidden md:inline-block" },
  { id: "skills", label: "Agent Skills", from: "" },
  { id: "about", label: "About", from: "" },
  { id: "contact", label: "Contact", from: "" },
];

export default function Nav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [active, setActive] = useState("");
  // Track which section is in view to light the matching nav link.
  useEffect(() => {
    if (pathname !== "/") {
      setActive("");
      return;
    }
    const ids = sections.map((s) => s.id);
    const els = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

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

  return (
    <>
      {/* The pill positions itself rather than sitting inside a flex header:
          one element, one place its geometry is defined. */}
      <div className="nav-pill">
      {/* From 640px the links sit in the bar's true centre: a three-column
          grid with equal outer columns. With justify-between they were spaced
          evenly instead, and since "harshith" is twice as wide as the theme
          toggle, the row sat 20 to 30px right of centre and read as crooked.
          A phone keeps justify-between, with the logo's square given the
          toggle's 36px box so the two ends match and the row centres anyway;
          equal grid columns would not leave the toggle room there. */}
      <nav className="flex w-full items-center justify-between rounded-full py-2 sm:grid sm:grid-cols-[1fr_auto_1fr]">
        <Link
          to="/"
          onClick={() => pathname === "/" && goTo("top")}
          className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 justify-self-start text-[15px] font-semibold tracking-tight text-ink sm:h-auto sm:w-auto sm:justify-start"
          aria-label="Harshith, home"
        >
          <span
            aria-hidden
            className="inline-block h-2.5 w-2.5 rounded-[3px] bg-accent transition-transform duration-300 group-hover:rotate-45"
          />
          <span className="hidden sm:inline">harshith</span>
        </Link>

        <div className="flex items-center">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => goTo(s.id)}
              aria-current={active === s.id ? "true" : undefined}
              className={`nav-link relative rounded-full py-2 font-semibold transition-colors duration-300 ${
                s.from
              } ${active === s.id ? "text-accent-ink" : "text-ink"}`}
              style={{ touchAction: "manipulation" }}
            >
              {active === s.id && (
                <span
                  aria-hidden
                  className="absolute inset-0 -z-10 rounded-full bg-accent-dim"
                />
              )}
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1 justify-self-end">
          <span className="hidden h-5 w-px bg-line sm:inline-block" aria-hidden />
          <ThemeToggle />
        </div>
      </nav>
      </div>
    </>
  );
}
