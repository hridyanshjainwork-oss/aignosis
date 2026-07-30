/**
 * Neural-network geometry, traced from the reference animation.
 *
 * Coordinates are in the shared 1280x720 scene space. Everything downstream
 * (the inline SVG, the generated `public/network.svg`, the draw-on timeline)
 * reads from here so the graphic and the animation can never drift apart.
 */

export interface NetworkNode {
  id: string;
  x: number;
  y: number;
  /** Visual radius of the solid core. */
  r: number;
}

export interface NetworkEdge {
  id: string;
  from: string;
  to: string;
}

/** The orb settles here and becomes the network's root node. */
export const ORB_HOME = { x: 640, y: 355 } as const;

/** Pseudo-node id for the orb, so edges can originate from it. */
export const ORB_ID = "orb";

export const NETWORK_NODES: NetworkNode[] = [
  { id: "n0", x: 240, y: 218, r: 9 },
  { id: "n1", x: 447, y: 165, r: 9 },
  { id: "n2", x: 729, y: 121, r: 9.5 },
  { id: "n3", x: 985, y: 110, r: 9 },
  { id: "n4", x: 447, y: 291, r: 9 },
  { id: "n5", x: 658, y: 249, r: 10 },
  { id: "n6", x: 902, y: 242, r: 9 },
  { id: "n7", x: 919, y: 385, r: 9 },
  { id: "n8", x: 295, y: 485, r: 9 },
  { id: "n9", x: 501, y: 455, r: 9 },
  { id: "n10", x: 787, y: 480, r: 9 },
  { id: "n11", x: 1036, y: 478, r: 9 },
  { id: "n12", x: 627, y: 536, r: 8.5 },
  { id: "n13", x: 437, y: 610, r: 8.5 },
  { id: "n14", x: 898, y: 609, r: 8.5 },
];

const EDGE_PAIRS: [string, string][] = [
  [ORB_ID, "n5"],
  [ORB_ID, "n12"],
  ["n0", "n1"],
  ["n0", "n4"],
  ["n0", "n8"],
  ["n1", "n2"],
  ["n1", "n4"],
  ["n2", "n3"],
  ["n2", "n5"],
  ["n2", "n6"],
  ["n3", "n6"],
  ["n3", "n11"],
  ["n4", "n5"],
  ["n4", "n8"],
  ["n4", "n9"],
  ["n5", "n6"],
  ["n5", "n7"],
  ["n5", "n10"],
  ["n6", "n7"],
  ["n7", "n10"],
  ["n7", "n11"],
  ["n8", "n9"],
  ["n8", "n13"],
  ["n9", "n12"],
  ["n10", "n11"],
  ["n10", "n12"],
  ["n10", "n14"],
  ["n11", "n14"],
  ["n12", "n13"],
  ["n12", "n14"],
];

const POINTS: Record<string, { x: number; y: number }> = {
  [ORB_ID]: { x: ORB_HOME.x, y: ORB_HOME.y },
  ...Object.fromEntries(NETWORK_NODES.map((n) => [n.id, { x: n.x, y: n.y }])),
};

/**
 * Breadth-first ring index for every node, measured out from the orb. Edges are
 * drawn ring by ring so the mesh visibly grows *out of* the orb rather than
 * appearing all at once.
 */
function computeRings(): Record<string, number> {
  const adjacency: Record<string, string[]> = {};
  for (const [a, b] of EDGE_PAIRS) {
    (adjacency[a] ??= []).push(b);
    (adjacency[b] ??= []).push(a);
  }

  const ring: Record<string, number> = { [ORB_ID]: 0 };
  let frontier = [ORB_ID];
  let depth = 0;

  while (frontier.length) {
    depth += 1;
    const next: string[] = [];
    for (const id of frontier) {
      for (const neighbour of adjacency[id] ?? []) {
        if (ring[neighbour] === undefined) {
          ring[neighbour] = depth;
          next.push(neighbour);
        }
      }
    }
    frontier = next;
  }

  return ring;
}

export const NODE_RING = computeRings();

export interface DrawableEdge extends NetworkEdge {
  /** Path data oriented so the line grows away from the orb. */
  d: string;
  /** Draw order: how many hops from the orb this edge starts. */
  ring: number;
  /** Length in scene units — used to keep draw speed roughly constant. */
  length: number;
}

/**
 * Edges, each oriented outward from the orb and sorted by distance from it.
 * `pathLength` is normalised to 1 at render time, so the dash animation needs
 * no per-path measurement and stays correct at any viewport size.
 */
export const NETWORK_EDGES: DrawableEdge[] = EDGE_PAIRS.map(([a, b]) => {
  const ringA = NODE_RING[a] ?? 99;
  const ringB = NODE_RING[b] ?? 99;
  // Start from whichever end is closer to the orb.
  const [from, to] = ringA <= ringB ? [a, b] : [b, a];
  const p1 = POINTS[from];
  const p2 = POINTS[to];
  return {
    id: `${from}-${to}`,
    from,
    to,
    ring: Math.min(ringA, ringB),
    d: `M${p1.x} ${p1.y}L${p2.x} ${p2.y}`,
    length: Math.hypot(p2.x - p1.x, p2.y - p1.y),
  };
}).sort((a, b) => a.ring - b.ring || a.length - b.length);

/** Nodes in the order they light up — innermost ring first. */
export const NODES_BY_RING = [...NETWORK_NODES].sort(
  (a, b) => (NODE_RING[a.id] ?? 99) - (NODE_RING[b.id] ?? 99),
);
