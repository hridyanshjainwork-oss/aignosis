import gsap from "gsap";

import { EASE, SCENE } from "./constants";
import { WORDMARK_TAIL } from "@/lib/logo-glyphs";
import type { TimelineContext } from "./types";

const TRAVEL_X = SCENE.centre.x - WORDMARK_TAIL.x;
const TRAVEL_Y = SCENE.centre.y - WORDMARK_TAIL.y;

/**
 * Timeline 2 — The glow detaches and becomes the orb.
 *
 * The light left behind by the sweep condenses at the tail of the wordmark,
 * tears free, and inflates into a sphere that swallows the logo. Particles
 * shear off to the right as it goes. The orb then drifts to the centre of the
 * scene and collapses down to the size it holds for the rest of the sequence.
 *
 * This timeline also owns the camera: it pushes in while tracking the orb from
 * the wordmark to centre frame, then pulls back to reveal the room the network
 * is about to fill.
 */
export function createOrbTimeline({ q, reducedMotion }: TimelineContext) {
  const tl = gsap.timeline();

  const orb = q("[data-orb]");
  const orbCore = q("[data-orb-core]");
  const bloom = q("[data-orb-bloom]");
  const particles = q("[data-particle]");
  const particleCloud = q("[data-particles]");
  const glyphs = q("[data-wordmark] path");
  const tagline = q("[data-tagline]");
  const hot = q("[data-logo-hot]");
  const camera = q("[data-camera]");
  const floor = q("[data-floor]");

  if (reducedMotion) {
    tl.set(orb, { x: TRAVEL_X, y: TRAVEL_Y, scale: 1, opacity: 1 });
    tl.set([glyphs, tagline, hot], { opacity: 0 });
    tl.set(floor, { opacity: 1 });
    tl.set(particleCloud, { autoAlpha: 0 });
    tl.to({}, { duration: 0.5 });
    return tl;
  }

  tl.set(orb, { x: 0, y: 0, scale: 0.12, transformOrigin: "50% 50%" });
  tl.set(bloom, { scale: 1.5, transformOrigin: "50% 50%" });

  // --- Gathering: the residue of the sweep pulls itself into a bead of light.
  tl.to(orb, { opacity: 1, duration: 0.35, ease: "power1.out" }, 0);
  tl.to(orb, { scale: 1, duration: 0.65, ease: "power2.in" }, 0);

  // --- Detach and inflate. The orb overshoots to fill the frame, hiding the
  // logo behind pure light, then settles. The curve is front-loaded: most of
  // the growth happens in the first third, as in the reference.
  tl.to(orb, { scale: 5.4, duration: 0.85, ease: "power1.inOut" }, 0.65);
  tl.to(
    orb,
    { x: TRAVEL_X, y: TRAVEL_Y, duration: 1.0, ease: "power1.inOut" },
    0.85,
  );

  // The halo is counter-scaled through the inflation: left to itself it grows
  // several screen widths wide and floods the frame with flat magenta.
  tl.to(bloom, { scale: 0.8, duration: 0.85, ease: "power1.inOut" }, 0.65);

  // Core brightens as it inflates — the middle goes almost white.
  tl.to(orbCore, { opacity: 1, duration: 0.6, ease: "power2.out" }, 0.85);

  // --- Collapse to the resting size the network roots into.
  tl.to(orb, { scale: 1, duration: 0.72, ease: EASE.collapse }, 1.5);
  tl.to(bloom, { scale: 1.3, opacity: 0.45, duration: 0.7, ease: EASE.collapse }, 1.5);

  // --- Particle shear. Each particle carries its own vector on data-dx/data-dy;
  // the cloud fades as a group so the per-particle opacities stay intact.
  tl.to(particleCloud, { autoAlpha: 1, duration: 0.3, ease: "power1.out" }, 0.5);
  tl.fromTo(
    particles,
    { x: 0, y: 0, scale: 0.2 },
    {
      x: (i, el: Element) => Number(el.getAttribute("data-dx") ?? 0),
      y: (i, el: Element) => Number(el.getAttribute("data-dy") ?? 0),
      scale: 1,
      duration: 1.05,
      ease: "power2.out",
      stagger: { each: 0.006, from: "random" },
    },
    0.5,
  );
  tl.to(particleCloud, { autoAlpha: 0, duration: 0.6, ease: "power1.in" }, 1.55);

  // --- The wordmark dissolves, right to left, as the light overtakes it. Each
  // letter drifts toward the orb as it goes rather than blurring: this lands in
  // the middle of the orb's full-size frames, and eight simultaneous blur
  // filters there were the last thing costing dropped frames.
  tl.to(
    glyphs,
    {
      opacity: 0,
      x: (i, el: Element) =>
        (WORDMARK_TAIL.x - ((el as SVGGraphicsElement).getBBox().x + 40)) * 0.16,
      scaleY: 0.94,
      transformOrigin: `50% ${WORDMARK_TAIL.y}px`,
      duration: 0.55,
      ease: "power2.in",
      stagger: { each: 0.07, from: "end" },
    },
    1.1,
  );
  tl.to(hot, { autoAlpha: 0, duration: 0.3 }, 1.1);
  tl.to(
    tagline,
    { opacity: 0, filter: "blur(8px)", duration: 0.5, ease: "power2.in" },
    1.15,
  );

  // The lockup is finished for good; drop it out of the render tree so it
  // stops costing a rasterisation pass on every later frame.
  tl.set(q("[data-logo]"), { autoAlpha: 0 }, 1.75);

  // --- Camera. Push in on the orb, then pull back for the network reveal.
  tl.set(camera, { transformOrigin: `${WORDMARK_TAIL.x}px ${WORDMARK_TAIL.y}px` }, 0);
  tl.to(camera, { scale: 1.22, duration: 1.1, ease: "power2.inOut" }, 0.55);
  tl.to(
    camera,
    {
      scale: 1,
      transformOrigin: `${SCENE.centre.x}px ${SCENE.centre.y}px`,
      duration: 0.95,
      ease: "power2.inOut",
    },
    1.4,
  );

  // The floor light comes up as the camera pulls back and the room appears.
  tl.fromTo(
    floor,
    { opacity: 0 },
    { opacity: 1, duration: 0.9, ease: "power2.out" },
    1.5,
  );

  return tl;
}
