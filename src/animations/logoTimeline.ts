import gsap from "gsap";

import { EASE } from "./constants";
import type { TimelineContext } from "./types";

/**
 * Timeline 1 — Logo reveal.
 *
 * The wordmark fades up out of the light background, then a magenta light
 * streak sweeps left to right across it. The streak has two parts that move in
 * lockstep: a free-floating comet (visible on the background) and a masked
 * magenta copy of the letterforms, so the glow appears to pass *through* the
 * type rather than simply over it.
 *
 * The sweep finishes at the right edge of the wordmark, which is exactly where
 * Timeline 2 picks the energy up and inflates it into the orb.
 */
export function createLogoTimeline({ q, reducedMotion }: TimelineContext) {
  const tl = gsap.timeline();

  const wordmark = q("[data-wordmark] path");
  const tagline = q("[data-tagline]");
  const sweep = q("[data-sweep]");
  const sweepMask = q("[data-sweep-mask]");
  const hot = q("[data-logo-hot]");

  if (reducedMotion) {
    tl.set([wordmark, tagline], { opacity: 1, filter: "none" });
    tl.set([sweep, hot], { opacity: 0 });
    tl.to({}, { duration: 0.4 });
    return tl;
  }

  // Letterforms rise out of the background: opacity plus a whisper of blur so
  // they resolve rather than simply appear.
  tl.fromTo(
    wordmark,
    { opacity: 0, filter: "blur(9px)" },
    {
      opacity: 1,
      filter: "blur(0px)",
      duration: 0.72,
      ease: EASE.fade,
      stagger: { each: 0.028, from: "start" },
    },
    0.05,
  );

  tl.fromTo(
    tagline,
    { opacity: 0, filter: "blur(6px)" },
    { opacity: 1, filter: "blur(0px)", duration: 0.6, ease: EASE.fade },
    0.3,
  );

  // The sweep. Head travels from just left of the "A" to the right edge of the
  // final "s" — which is exactly where Timeline 2 grows the orb.
  const sweepTargets = [...sweep, ...sweepMask];
  const tail = q("[data-sweep-tail]");

  tl.set(sweepTargets, { x: 250, opacity: 0 }, 0);

  tl.to(sweepTargets, { opacity: 1, duration: 0.22, ease: "power1.out" }, 0.15);
  tl.to(sweepTargets, { x: 880, duration: 1.05, ease: EASE.sweep }, 0.15);

  // Tail stretches as the streak accelerates, then compresses as it lands.
  tl.fromTo(
    tail,
    { scaleX: 0.4 },
    { scaleX: 1.4, duration: 0.5, ease: "power2.out" },
    0.15,
  );
  tl.to(tail, { scaleX: 0.35, duration: 0.55, ease: "power2.in" }, 0.65);

  tl.to(sweep, { opacity: 0, duration: 0.42, ease: "power2.in" }, 0.98);

  // The masked magenta letterforms stay a beat longer so the type keeps a warm
  // afterglow as the streak leaves.
  tl.to(hot, { opacity: 0, duration: 0.5, ease: "power2.in" }, 1.05);

  return tl;
}
