import { useEffect, useState } from "react";

/**
 * "Hello" in English, Hindi and Kannada, in Latin letters so it never falls
 * back to a font the page doesn't ship. One word swaps every few seconds
 * with a blur crossfade, after sumitsharma.pro. Screen readers get the first
 * word once: the cycling copy is hidden from them, because a live region
 * that changes every three seconds is noise.
 */
const WORDS = ["Hello", "Namaste", "Namaskara"];

export default function Greeting() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2800);
    return () => clearInterval(t);
  }, []);
  return (
    <p className="era-greet">
      <span className="sr-only">Hello, I'm</span>
      <span aria-hidden className="era-greet-word">
        {WORDS.map((w, k) => (
          <span key={w} className={k === i ? "is-on" : ""}>{w}, I'm</span>
        ))}
      </span>
    </p>
  );
}
