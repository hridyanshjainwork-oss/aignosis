import gsap from "gsap";

import { EDGE_STAGGER } from "./constants";
import type { TimelineContext } from "./types";

const ringOf = (el: Element) => Number(el.getAttribute("data-ring") ?? 0);

/**
 * Delay for each edge: 120ms per ring of the graph, with the edges inside a
 * ring fanned across that ring's own slot so no two land in lockstep.
 */
function edgeDelays(edges: Element[]): number[] {
  const counts = new Map<number, number>();
  for (const el of edges) {
    const r = ringOf(el);
    counts.set(r, (counts.get(r) ?? 0) + 1);
  }

  const seen = new Map<number, number>();
  return edges.map((el) => {
    const r = ringOf(el);
    const index = seen.get(r) ?? 0;
    seen.set(r, index + 1);
    return r * EDGE_STAGGER + (index / (counts.get(r) ?? 1)) * EDGE_STAGGER;
  });
}

/**
 * Timeline 3 — The orb draws the network.
 *
 * Every edge is a `<path pathLength="1" stroke-dasharray="1">`, so drawing it on
 * is a single tween of `stroke-dashoffset` from 1 to 0 — resolution independent,
 * with no per-path length measurement. Because `network-data` orients each edge
 * away from the orb and sorts them by hop distance, the mesh visibly grows
 * outward from the centre rather than fading in as a whole.
 *
 * The 120ms stagger is applied per ring of the graph: everything one hop from
 * the orb starts together, the next ring 120ms later, and so on.
 */
export function createNetworkTimeline({ q, reducedMotion }: TimelineContext) {
  const tl = gsap.timeline();

  const edges = q("[data-edge]");
  const nodes = q("[data-node]");
  const network = q("[data-network]");
  const orb = q("[data-orb]");

  tl.set(network, { opacity: 1 });

  if (reducedMotion) {
    tl.set(edges, { strokeDashoffset: 0, opacity: 1 });
    tl.set(nodes, { opacity: 1, scale: 1, transformOrigin: "50% 50%" });
    tl.set(orb, { autoAlpha: 0 });
    tl.to({}, { duration: 0.3 });
    return tl;
  }

  const delays = edgeDelays(edges);

  tl.fromTo(
    edges,
    { strokeDashoffset: 1, opacity: 0 },
    {
      strokeDashoffset: 0,
      opacity: 1,
      duration: 0.62,
      ease: "power2.out",
      stagger: (i) => delays[i] ?? 0,
    },
    0,
  );

  // Each node flares on just after the line that reaches it completes.
  tl.fromTo(
    nodes,
    { opacity: 0, scale: 0.1, transformOrigin: "50% 50%" },
    {
      opacity: 1,
      scale: 1,
      duration: 0.42,
      ease: "back.out(2.4)",
      stagger: (i, el: Element) => ringOf(el) * EDGE_STAGGER + 0.34,
    },
    0,
  );

  // Once the mesh is standing on its own, the orb gives the centre of the frame
  // over to the counter.
  tl.to(orb, { autoAlpha: 0, scale: 0.55, duration: 0.65, ease: "power2.inOut" }, 0.8);

  return tl;
}

/** Per-cycle length and offset of the node breath. */
const PULSE_DURATION = 0.8;
const PULSE_STAGGER = 0.035;
/**
 * Cycles the breath runs for.
 *
 * Worth knowing before changing any of these three: a repeat on a staggered
 * tween repeats the *whole stagger spread*, so the total is
 * `(spread + duration) * (repeat + 1)`, not `duration * (repeat + 1)`. With
 * fifteen nodes an innocent-looking `repeat: 3` ran for nine seconds and made
 * the master timeline outlive its own hand-off — the hero sat fully visible but
 * inert for three seconds waiting for it to finish.
 */
const PULSE_REPEAT = 1;

/**
 * Timeline 4 — Node pulse.
 *
 * A slow, offset breath across the mesh, lasting about as long as the counter
 * beside it. Only `opacity` and `transform` move, so every pulse stays on the
 * compositor.
 */
export function createPulseTimeline({ q, reducedMotion }: TimelineContext) {
  const tl = gsap.timeline();

  if (reducedMotion) {
    tl.to({}, { duration: 0.1 });
    return tl;
  }

  const breath = {
    duration: PULSE_DURATION,
    ease: "sine.inOut",
    repeat: PULSE_REPEAT,
    yoyo: true,
    stagger: { each: PULSE_STAGGER, from: "center" as const },
  };

  tl.to(
    q("[data-node-halo]"),
    { ...breath, opacity: 0.32, scale: 1.55, transformOrigin: "50% 50%" },
    0,
  );

  tl.to(q("[data-node-core]"), { ...breath, opacity: 0.7 }, 0.12);

  return tl;
}
