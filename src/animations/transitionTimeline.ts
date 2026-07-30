import gsap from "gsap";

import { EASE, SCENE } from "./constants";
import type { TimelineContext } from "./types";

/** When the scene has finished retiring and the flat crossfade can begin. */
export const HANDOFF_AT = 1.05;

/**
 * Timeline 7 — Hand-off to the hero.
 *
 * The network expands past the edge of the frame while the mission words drift
 * up and out, and a light veil washes the whole scene to a flat tone. Only then
 * does the preloader itself dissolve into the page.
 *
 * That order is deliberate and load-bearing for performance. Crossfading the
 * preloader while its SVG scene was still live meant flattening a few hundred
 * gradient-filled nodes into a texture on every frame, on top of the hero's own
 * backdrop — the one stretch of the sequence that could not hold 60fps. Retiring
 * the scene first leaves two flat gradient layers to cross, which is cheap. It
 * costs nothing visually: by the time the scene is hidden, everything in it has
 * already animated to zero behind the veil.
 *
 * The preloader element is only removed once this timeline reports done — see
 * `usePreloader`. Note that `root` comes in on the context rather than through
 * `q`: a scoped selector only matches descendants, so it can never return the
 * container it is scoped to.
 */
export function createTransitionTimeline({
  root,
  q,
  reducedMotion,
}: TimelineContext) {
  const tl = gsap.timeline();

  const scene = q("[data-scene]");
  const network = q("[data-network]");
  const words = q("[data-word]");
  const floor = q("[data-floor]");

  if (reducedMotion) {
    tl.to(root, { opacity: 0, duration: 0.4, ease: "none" });
    return tl;
  }

  // The mesh blooms back up and pushes outward through the frame.
  tl.to(network, { opacity: 0.45, duration: 0.3, ease: "power2.out" }, 0);
  tl.to(
    network,
    {
      scale: 2.0,
      opacity: 0,
      transformOrigin: `${SCENE.centre.x}px ${SCENE.centre.y}px`,
      duration: 0.9,
      ease: EASE.expand,
    },
    0.2,
  );

  tl.to(
    words,
    { opacity: 0, y: -26, duration: 0.68, ease: "power2.in", stagger: 0.05 },
    0.3,
  );

  tl.to(floor, { opacity: 0, duration: 0.6, ease: "power2.in" }, 0.4);

  // The veil washes the scene to a flat tone. Opacity only: the element is a
  // full-viewport gradient, and rescaling it re-rasterises that gradient every
  // frame. The radial falloff already reads as a bloom.
  tl.fromTo(
    q("[data-veil]"),
    { opacity: 0 },
    { opacity: 1, duration: 0.75, ease: EASE.expand },
    0.3,
  );

  // Everything inside the scene is now at zero. Drop it out of the render tree
  // so the crossfade below has only flat colour to composite.
  tl.set(scene, { autoAlpha: 0 }, HANDOFF_AT);

  // The preloader itself dissolves last. `usePreloader` fades the hero up on
  // the same curve, so the two cross rather than cut.
  tl.to(root, { opacity: 0, duration: 0.62, ease: "power2.inOut" }, HANDOFF_AT);

  return tl;
}
