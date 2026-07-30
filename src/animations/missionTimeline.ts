import gsap from "gsap";

import { EASE } from "./constants";
import type { TimelineContext } from "./types";

/**
 * Timeline 6 — Detect. Act. Thrive.
 *
 * The mesh and the counter recede, then the three words arrive one at a time.
 * Each is animated independently: it fades up with a magenta bloom behind it,
 * the bloom decays, and the word settles into ink. No word waits on its
 * neighbours — they simply start half a second apart.
 *
 * The network is faded down to a trace rather than to zero, so Timeline 7 has
 * something to expand into the hero.
 */
export function createMissionTimeline({ q, reducedMotion }: TimelineContext) {
  const tl = gsap.timeline();

  const network = q("[data-network]");
  const counter = q("[data-counter]");
  const words = q("[data-word]");
  const wordGlows = q("[data-word-glow]");

  if (reducedMotion) {
    tl.set(network, { opacity: 0.12 });
    tl.set(counter, { autoAlpha: 0 });
    tl.set(words, { opacity: 1 });
    tl.set(wordGlows, { opacity: 0 });
    tl.to({}, { duration: 0.6 });
    return tl;
  }

  tl.to(network, { opacity: 0.1, duration: 0.55, ease: EASE.fade }, 0);
  tl.to(
    counter,
    { autoAlpha: 0, filter: "blur(7px)", duration: 0.45, ease: "power2.in" },
    0.05,
  );

  // Word 1 at +0.72s, word 2 at +1.18s, word 3 at +1.60s — the roughly
  // half-second cadence of the reference.
  const starts = [0.72, 1.18, 1.6];

  words.forEach((word, i) => {
    const at = starts[i] ?? 0.72 + i * 0.48;
    tl.fromTo(
      word,
      { opacity: 0, filter: "blur(10px)", scale: 0.96, transformOrigin: "50% 50%" },
      {
        opacity: 1,
        filter: "blur(0px)",
        scale: 1,
        duration: 0.62,
        ease: EASE.fade,
      },
      at,
    );

    const glow = wordGlows[i];
    if (glow) {
      tl.fromTo(
        glow,
        { opacity: 0 },
        { opacity: 0.9, duration: 0.26, ease: "power2.out" },
        at,
      );
      tl.to(glow, { opacity: 0, duration: 0.62, ease: "power2.in" }, at + 0.28);
    }
  });

  return tl;
}
