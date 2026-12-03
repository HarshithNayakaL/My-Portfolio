import { useCallback, useEffect, useRef, useState } from "react";

export type DeckSlide = { src: string; small: string; caption: string; alt: string };

/**
 * Screens of one product as a stack of cards. The front card shows; after a
 * few seconds it slides down and away and goes to the back, and the card
 * behind it comes forward. Every slide is a 1600x1000 capture, so the deck
 * never changes height.
 *
 * It only advances while it is on screen, and stops for good once someone
 * uses a control: a slideshow that keeps moving after you have reached for
 * it is the most common complaint about them. Reduced motion gets no
 * autoplay and no movement, only the swap. There is always a pause button,
 * because content that moves on its own for more than five seconds needs
 * one (WCAG 2.2.2).
 *
 * `decorative` is for the homepage, which loads screenshots from /era/ with
 * empty alt so Google Images never takes one as the page's picture of the
 * owner (see WorkGrid); the case study page passes real alt text and /shots/.
 */
const DEPTH = 3;
const INTERVAL = 4200;

export default function ShotDeck({
  slides,
  label,
  decorative = false,
}: {
  slides: DeckSlide[];
  label: string;
  decorative?: boolean;
}) {
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce.current) setPlaying(false);
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = useCallback(
    (to: number, dir: 1 | -1 = 1) => {
      setActive((cur) => {
        const next = ((to % n) + n) % n;
        if (next === cur) return cur;
        // Only a forward step throws the front card to the back; going back
        // just brings the last card forward.
        if (dir === 1 && !reduce.current) setLeaving(cur);
        return next;
      });
    },
    [n],
  );

  useEffect(() => {
    if (leaving === null) return;
    const t = setTimeout(() => setLeaving(null), 520);
    return () => clearTimeout(t);
  }, [leaving]);

  useEffect(() => {
    if (!playing || !visible || held) return;
    const t = setTimeout(() => go(active + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [playing, visible, held, active, go]);

  const user = (fn: () => void) => () => {
    setPlaying(false);
    fn();
  };

  const prefix = decorative ? "/era" : "";

  return (
    <div
      ref={root}
      className="deck"
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHeld(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") user(() => go(active + 1))();
        if (e.key === "ArrowLeft") user(() => go(active - 1, -1))();
      }}
    >
      <div className="deck-stack">
        {slides.map((s, i) => {
          const pos = (i - active + n) % n;
          const out = i === leaving;
          return (
            <figure
              key={s.src}
              className={`deck-card ${out ? "is-out" : ""}`}
              data-pos={out ? undefined : Math.min(pos, DEPTH)}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              aria-hidden={pos !== 0}
            >
              <img
                src={`${prefix}${s.small}`}
                srcSet={`${prefix}${s.small} 640w, ${prefix}${s.src} 1600w`}
                sizes="(min-width: 860px) 740px, calc(100vw - 2.5rem)"
                width={1600}
                height={1000}
                alt={decorative ? "" : s.alt}
                loading={i === 0 ? undefined : "lazy"}
                decoding="async"
                draggable={false}
              />
            </figure>
          );
        })}
      </div>

      <div className="deck-bar">
        <p className="deck-caption" aria-live={playing ? "off" : "polite"}>
          <span className="deck-count">
            {active + 1}/{n}
          </span>{" "}
          {slides[active].caption}
        </p>
        <div className="deck-controls">
          <button type="button" className="deck-btn" aria-label="Previous screen" onClick={user(() => go(active - 1, -1))}>
            <svg viewBox="0 0 16 16" aria-hidden><path d="M10 3 5 8l5 5" /></svg>
          </button>
          <button
            type="button"
            className="deck-btn"
            aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? (
              <svg viewBox="0 0 16 16" aria-hidden><path d="M5.5 3.5v9M10.5 3.5v9" /></svg>
            ) : (
              <svg viewBox="0 0 16 16" aria-hidden><path d="M5 3.2v9.6L12.5 8z" className="fill" /></svg>
            )}
          </button>
          <button type="button" className="deck-btn" aria-label="Next screen" onClick={user(() => go(active + 1))}>
            <svg viewBox="0 0 16 16" aria-hidden><path d="m6 3 5 5-5 5" /></svg>
          </button>
        </div>
      </div>
      <ol className="deck-dots" aria-label="Screens">
        {slides.map((s, i) => (
          <li key={s.src}>
            <button
              type="button"
              aria-label={`Screen ${i + 1}: ${s.caption}`}
              aria-current={i === active ? "true" : undefined}
              onClick={user(() => go(i, i > active ? 1 : -1))}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}
