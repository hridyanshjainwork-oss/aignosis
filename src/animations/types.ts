import type gsap from "gsap";

/**
 * Every timeline factory receives the same context: a scoped selector rooted at
 * the preloader element, plus whether the visitor has asked for reduced motion.
 *
 * Scoping through `gsap.context` keeps the components free of animation wiring —
 * they render markup with stable `data-*` hooks and nothing else.
 */
export interface TimelineContext {
  /** Scoped selector from `gsap.context` — never escapes the preloader root. */
  q: gsap.utils.SelectorFunc;
  reducedMotion: boolean;
}

export type TimelineFactory = (ctx: TimelineContext) => gsap.core.Timeline;
