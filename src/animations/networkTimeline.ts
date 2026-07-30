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

/**
 * Timeline 4 — Node pulse.
 *
 * A slow, offset breath across the mesh. Only `opacity` and `transform` move,
 * so every pulse stays on the compositor.
 */
export function createPulseTimeline({ q, reducedMotion }: TimelineContext) {
  const tl = gsap.timeline();

  if (reducedMotion) {
    tl.to({}, { duration: 0.1 });
    return tl;
  }

  tl.to(
    q("[data-node-halo]"),
    {
      opacity: 0.32,
      scale: 1.55,
      transformOrigin: "50% 50%",
      duration: 0.95,
      ease: "sine.inOut",
      repeat: 3,
      yoyo: true,
      stagger: { each: 0.09, from: "center" },
    },
    0,
  );

  tl.to(
    q("[data-node-core]"),
    {
      opacity: 0.7,
      duration: 0.95,
      ease: "sine.inOut",
      repeat: 3,
      yoyo: true,
      stagger: { each: 0.09, from: "center" },
    },
    0.12,
  );

  return tl;
}
