import gsap from "gsap";

import { COUNTER_TARGET, EASE } from "./constants";
import type { TimelineContext } from "./types";

const format = (value: number) => Math.round(value).toLocaleString("en-US");

/**
 * Timeline 5 — Impact counter.
 *
 * Counts 0 → 248,392 on a decelerating curve, so the number sprints away and
 * then crawls the last stretch. The digits are SVG text with `text-anchor:
 * middle` and tabular figures, so rewriting the string never reflows anything
 * around it.
 */
export function createCounterTimeline({ q, reducedMotion }: TimelineContext) {
  const tl = gsap.timeline();

  const group = q("[data-counter]");
  // Both the ink numerals and the magenta bloom behind them carry the value, so
  // the glow never lags the number it is lighting.
  const values = q("[data-counter-value]");
  const glow = q("[data-counter-glow]");

  const write = (n: number) => {
    const text = format(n);
    for (const el of values) el.textContent = text;
  };

  if (reducedMotion) {
    write(COUNTER_TARGET);
    tl.set(group, { opacity: 1 });
    tl.to({}, { duration: 0.4 });
    return tl;
  }

  const counter = { n: 0 };
  write(0);

  tl.fromTo(
    group,
    { opacity: 0, scale: 0.94, transformOrigin: "50% 50%" },
    { opacity: 1, scale: 1, duration: 0.5, ease: EASE.fade },
    0,
  );

  // A magenta bloom rides the first moments of the count, then falls away and
  // leaves the number sitting in plain ink.
  tl.fromTo(
    glow,
    { opacity: 0.85 },
    { opacity: 0, duration: 1.4, ease: "power2.in" },
    0.1,
  );

  tl.to(
    counter,
    {
      n: COUNTER_TARGET,
      duration: 1.75,
      ease: EASE.count,
      onUpdate: () => write(counter.n),
      onComplete: () => write(COUNTER_TARGET),
    },
    0.18,
  );

  return tl;
}
