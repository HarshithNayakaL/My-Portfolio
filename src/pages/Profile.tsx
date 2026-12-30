import { approach, approachLead } from "../data/approach";
import { Link } from "react-router-dom";
import { ArrowLeft } from "@phosphor-icons/react";
import { EMAIL, GITHUB, LINKEDIN, NAME, projects } from "../data/projects";
import { tiles as capabilities } from "../components/Capabilities";
import { facts, availability, headlineRole, identitySentence, stackSentence, experience, clientWork } from "../components/About";
import { profileQA } from "../data/profileQA";

/**
 * /about and /contact: the entity anchors.
 *
 * These exist because an answer engine looking for "who is this, where are
 * they, how do I reach them" had nowhere to land. The homepage carries both
 * as anchors — #about and #contact — and an anchor is not a page: it cannot
 * be cited on its own, cannot carry its own title and description, and does
 * not appear as a result. An audit of this site scored "about and contact
 * pages" as an outright failure for exactly that reason.
 *
 * They deliberately do not repeat the homepage sections. Two URLs carrying the
 * same paragraphs is a duplicate-content problem, and the homepage is the
 * stronger of the two. These carry what the homepage summarises: the full
 * record, stated once, in the place a machine expects to find it.
 */

type Doc = {
  title: string;
  /** The visible <h1>. "About" and "Contact" named nothing a search matches. */
  h1?: string;
  /** When set, the <h1> renders as name + headline on two visual lines; its
   *  text stays `h1` exactly, joined by a visually hidden " — ". */
  h1Split?: [string, string];
  /** The <title>, where "About | Name" says nothing a searcher asked. */
  searchTitle?: string;
  description: string;
  intro: string;
  sections: { h: string; p: string[] }[];
  /** Question-and-answer pairs rendered after the sections, with FAQPage schema. */
  qa?: { h: string; items: { q: string; a: string }[] };
};

export const profileDocs: Record<string, Doc> = {
  about: {
    title: "About",
    // The "who is he" page. It used to carry the role-and-city people-list
    // title as well, which put it in competition with the homepage for the
    // same query (see src/data/seo.ts); it now answers the name question and
    // leaves the role query to the homepage. Role, city and specialties are
    // still stated in the body, where an answer engine quotes them from.
    //
    // It also carries the word "portfolio", which nothing on this site used to
    // say. Every people-list answer engines build is assembled from pages that
    // name the thing they are — "<Name>'s Portfolio", "Portfolio of <Name>, an
    // AI Engineer" — and a survey of the pages being cited for
    // "AI engineer Bangalore portfolio" found the noun in the title of all of
    // them. This page claims it; the homepage keeps the role-and-city query, so
    // the two still answer different questions and do not compete again.
    h1: `About ${NAME}`,
    h1Split: [`About ${NAME}`, "The products, the background, how he builds, and the questions people ask"],
    searchTitle: `${NAME} — AI Engineer Portfolio and Background`,
    description: `The portfolio and background of ${NAME}: the AI products he builds, his role at DemandNXT, how he works as a technical partner, and his stack.`,
    intro: identitySentence,
    sections: [
      {
        h: "At a glance",
        p: [
          `${headlineRole} at ${facts.find((f) => f.k === "Company")?.v} · Bengaluru (Bangalore), India · ${availability}.`,
          "He builds AI products from the idea to the deploy. At DemandNXT he was promoted to AI Engineer and leads AI engineering across its six B2B brands. Outside it he builds his own products and takes on freelance work as a technical partner.",
          "He is heading toward product engineering: deciding what is worth building and who it is for, as well as building it.",
        ],
      },
      {
        // One line per product, name first: the shape a list answer quotes,
        // taken from the same data as the homepage so it cannot drift.
        h: "The products",
        p: [
          ...projects.map((pr) => `${pr.title}: ${pr.outcome}`),
          `Everything else he has published is on GitHub: ${GITHUB}.`,
        ],
      },
      {
        h: "What people bring him in for",
        p: capabilities.map((c) => `${c.title}. ${c.body.replace("I take the technical side", "He takes the technical side")}`),
      },
      {
        h: "Stack",
        p: [stackSentence],
      },
      {
        h: "Client work",
        p: [clientWork],
      },
      {
        h: "Experience",
        p: experience.map((e) => (e.when === "Now" ? `${e.title}, ${e.org}, now. ${e.note}` : `${e.title}, ${e.org}. ${e.note}`)),
      },
      {
        h: "How he builds",
        p: [approachLead, ...approach.map((st) => `${st.title}. ${st.body}`)],
      },
    ],
    qa: { h: `Questions people ask about ${NAME}`, items: profileQA },
  },
  contact: {
    title: "Contact",
    h1: `Bring in ${NAME} as your technical partner`,
    // The hiring page: "hire" and "technical partner" with the offer, but not
    // "AI Engineer in Bengaluru", which is the homepage's query (see
    // src/data/seo.ts). Availability for freelance work is stated on the site.
    searchTitle: `Hire ${NAME} — Technical Partner for AI Products`,
    description: `Hire ${NAME} as a freelance technical partner: in-house products, end-to-end agentic systems and software factories. Email ${EMAIL}.`,
    intro: `${identitySentence} Email is the direct route, and the form on the homepage reaches the same inbox.`,
    sections: [
      {
        h: "How to reach me",
        p: [
          `Email: ${EMAIL}. This is the fastest route and the one I read.`,
          `GitHub: ${GITHUB}. The rest of my public work is there.`,
          `LinkedIn: ${LINKEDIN}.`,
        ],
      },
      {
        h: "Availability and location",
        p: [
          `${availability}. Based in ${
            facts.find((f) => f.k === "Based in")?.v
          }, working with teams wherever they are.`,
          "There are no rates or turnaround times quoted anywhere on this site. Those depend entirely on the work, and publishing a number that cannot hold for every engagement would be a commitment rather than a fact.",
        ],
      },
      {
        h: "What helps in a first message",
        p: [
          "What you want to exist, who it is for, how the work runs today, and what a good outcome looks like. Not a specification: one written before anyone understands where it breaks usually describes the wrong system.",
          "If there is an existing stack, naming it saves a round trip. Which model or cloud you use is a wiring decision rather than an architectural one.",
        ],
      },
    ],
  },
};

const inlineLink = "text-ink underline underline-offset-4 hover:text-accent-ink";

/** The email and profile addresses, written out so they can be read and
 *  quoted, and linked because this is where people come to use them. As plain
 *  text, the Contact page's own answer was something nobody could tap. */
const contactLinks: Record<string, string> = {
  [EMAIL]: `mailto:${EMAIL}`,
  [GITHUB]: GITHUB,
  [LINKEDIN]: LINKEDIN,
};

/** "OpenReachOut: ..." reads the same, with the name linking to its case
 *  study. The page named both products and led to neither. */
function linkText(para: string) {
  const p = projects.find((pr) => para.startsWith(`${pr.title}: `));
  if (p) {
    return (
      <>
        <Link to={`/work/${p.slug}`} className={inlineLink}>
          {p.title}
        </Link>
        {para.slice(p.title.length)}
      </>
    );
  }
  const text = Object.keys(contactLinks).find((t) => para.includes(t));
  if (!text) return para;
  const at = para.indexOf(text);
  const web = text !== EMAIL;
  return (
    <>
      {para.slice(0, at)}
      <a
        href={contactLinks[text]}
        {...(web ? { target: "_blank", rel: "noreferrer noopener" } : {})}
        className={`${inlineLink} break-words`}
      >
        {text}
      </a>
      {para.slice(at + text.length)}
    </>
  );
}

export default function Profile({ doc }: { doc: "about" | "contact" }) {
  const d = profileDocs[doc];
  return (
    <article className="shell py-20 md:py-28">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-[max(12px,0.8125rem)] text-dim transition-colors hover:text-ink"
      >
        <ArrowLeft weight="bold" size={15} aria-hidden />
        All work
      </Link>
      {d.h1Split ? (
        <h1 className="mt-8 font-semibold tracking-tight">
          <span className="block text-4xl md:text-5xl">{d.h1Split[0]}</span>
          <span className="sr-only"> — </span>
          <span className="mt-3 block text-xl font-medium text-dim md:text-2xl">{d.h1Split[1]}</span>
        </h1>
      ) : (
        <h1 className="mt-8 text-4xl font-semibold tracking-tight md:text-5xl">{d.h1 ?? d.title}</h1>
      )}
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-dim">{d.intro}</p>
      <div className="mt-12 max-w-2xl space-y-10">
        {d.sections.map((s) => (
          <section key={s.h}>
            <h2 className="text-3xl tracking-tight md:text-4xl">{s.h}</h2>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-dim">
              {s.p.map((para) => (
                <p key={para.slice(0, 40)}>{linkText(para)}</p>
              ))}
            </div>
          </section>
        ))}
        {d.qa && (
          <section>
            <h2 className="text-3xl tracking-tight md:text-4xl">{d.qa.h}</h2>
            <div className="mt-6 space-y-7">
              {d.qa.items.map((item) => (
                <div key={item.q}>
                  <h3 className="text-xl tracking-tight text-ink md:text-2xl">{item.q}</h3>
                  <p className="mt-2 text-base leading-relaxed text-dim">{item.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
