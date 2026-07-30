import type gsap from "gsap";

/**
 * Every timeline factory receives the same context: a scoped selector rooted at
 * the preloader element, plus whether the visitor has asked for reduced motion.
 *
 * Scoping through `gsap.context` keeps the components free of animation wiring —
 * they render markup with stable `data-*` hooks and nothing else.
 */
export interface TimelineContext {
  /**
   * The preloader element itself.
   *
   * `q` resolves through `querySelectorAll`, which only ever sees *descendants*
   * — so `q("[data-preloader]")` silently matches nothing. Timeline 7 has to
   * animate the container, so it gets a direct handle instead.
   */
  root: Element;
  /** Scoped selector from `gsap.context` — never escapes the preloader root. */
  q: gsap.utils.SelectorFunc;
  reducedMotion: boolean;
}

export type TimelineFactory = (ctx: TimelineContext) => gsap.core.Timeline;
