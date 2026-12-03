/**
 * The banner: six helmets in a row, Ferrari to Ferrari, standing straight on
 * the page with a soft shadow under each. They used to sit in lit bays (a
 * wall, a spotlight, a glossy shelf); the owner preferred them without the
 * display case. Hovering one selects it the way a drawing tool does (a
 * bounding box with corner handles) and names the driver and team.
 */
const helmets = [
  { id: "schumacher", name: "Schumacher", team: "Ferrari" },
  { id: "alonso", name: "Alonso", team: "Renault" },
  { id: "raikkonen", name: "Räikkönen", team: "McLaren" },
  { id: "vettel", name: "Vettel", team: "Red Bull" },
  { id: "verstappen", name: "Verstappen", team: "Red Bull" },
  { id: "hamilton", name: "Hamilton", team: "Ferrari" },
];
// The cut-outs are all 320px tall and about 266 wide.
const W = 64;
const H = Math.round((W * 320) / 266);

export default function HelmetGrid() {
  return (
    // Decorative, and kept out of the page's text and images on purpose: the
    // helmets come before the profile photo, and a helmet must never become
    // the photo search results show for this page.
    <ul className="hg" aria-hidden>
      {helmets.map((h) => (
        <li key={h.id} className="hg-cell">
          <span aria-hidden className="hg-box"><i /><i /><i /><i /></span>
          <span aria-hidden className="hg-shadow" />
          <img
            src={`/era/helmet-${h.id}.webp`}
            alt=""
            width={W}
            height={H}
            decoding="async"
            // The page's text and photo come first; these are decoration.
            {...{ fetchpriority: "low" }}
            className="hg-helmet"
          />
          {/* The label lives in attributes and CSS draws it: as text, Google's
              AI Mode listed these six as the owner's "F1 competitors". */}
          <span aria-hidden className="hg-cap" data-name={h.name} data-team={h.team} />
        </li>
      ))}
    </ul>
  );
}
