import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { Project } from "../data/projects";
import { getCaseStudy } from "../data/caseStudies";
import { isDeployment } from "./links";

/**
 * The work as rows, the list view of the Work section: name and what it is
 * on the left, year and status on the right, stacked on a phone. On a wide
 * screen, hovering a row slides a preview card in beside the list with the
 * product's screenshot and its one-line outcome, after sumitsharma.pro. The
 * card is decoration (the same text is in the grid view and on the case
 * study), so it is hidden from assistive tech and its image has empty alt
 * and loads from /era/ like the grid's.
 */
const yearOf = (iso?: string) => (iso ? new Date(iso).getUTCFullYear() : null);

export default function WorkList({ items }: { items: Project[] }) {
  const [hot, setHot] = useState<string | null>(null);
  const [top, setTop] = useState(0);
  const box = useRef<HTMLOListElement>(null);
  const cur = items.find((p) => p.slug === hot);
  const cs = cur ? getCaseStudy(cur.slug) : undefined;

  const enter = (slug: string, el: HTMLElement) => {
    setHot(slug);
    setTop(el.offsetTop);
  };

  return (
    <div className="wl" onPointerLeave={() => setHot(null)}>
      <ol ref={box} className="wl-rows">
        {items.map((p) => {
          const study = getCaseStudy(p.slug);
          const live = p.links.some((l) => isDeployment(l.href));
          const year = yearOf(study?.published);
          return (
            <li
              key={p.slug}
              onPointerEnter={(e) => e.pointerType === "mouse" && enter(p.slug, e.currentTarget)}
              className={hot === p.slug ? "is-hot" : ""}
            >
              <Link to={`/work/${p.slug}`} className="wl-row" onFocus={(e) => enter(p.slug, e.currentTarget.parentElement!)}>
                <span className="wl-name">
                  <span className="wl-title">{p.title}</span>
                  <span className="wl-kicker">{p.kicker}</span>
                </span>
                <span className="wl-meta">
                  <span aria-hidden className={`era-mark ${live ? "" : "is-faint"}`} />
                  <span>{p.status === "in-progress" ? "In progress" : live ? "Live" : "Open source"}</span>
                  {year && <span className="wl-year">{year}</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <div aria-hidden className={`wl-peek ${cur ? "is-on" : ""}`} style={{ transform: `translate3d(0, ${top}px, 0)` }}>
        {cur && (
          <>
            {cs?.shot ? (
              <img src={`/era${cs.shot.small ?? cs.shot.src}`} alt="" width={640} height={400} decoding="async" />
            ) : (
              <span className="wl-peek-blank">{cur.tags.slice(0, 3).join(" · ")}</span>
            )}
            <span className="wl-peek-title">{cur.title}</span>
            <span className="wl-peek-text">{cur.outcome}</span>
          </>
        )}
      </div>
    </div>
  );
}
