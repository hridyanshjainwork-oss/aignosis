/**
 * Timings, palette and scene metrics shared by every timeline.
 *
 * All times are in seconds and are absolute positions on the master timeline,
 * measured off the reference video (24fps, 8s). Keeping them in one table means
 * the seven timelines can be authored independently and still line up.
 */

export const SCENE = {
  width: 1280,
  height: 720,
  /** Where the orb comes to rest and the network takes root. */
  centre: { x: 640, y: 355 },
} as const;

export const COLORS = {
  /** Deep plum of the wordmark. */
  ink: "#33062B",
  inkSoft: "#4A1B33",
  magenta: "#E10FBE",
  magentaHot: "#FF8CF6",
  magentaCore: "#FFD9FB",
  magentaDeep: "#A3007F",
  edge: "#A82C5E",
  bgCentre: "#F4F6F6",
  bgEdge: "#C3C3C3",
} as const;

/**
 * Master timeline layout. Each entry is `[start, duration]` in seconds; the
 * seven timelines are built in isolation and then dropped onto the master at
 * `start`.
 */
export const T = {
  logo: { start: 0, duration: 1.8 },
  orb: { start: 1.75, duration: 2.25 },
  network: { start: 3.6, duration: 1.5 },
  pulse: { start: 4.3, duration: 2.0 },
  counter: { start: 4.0, duration: 2.1 },
  mission: { start: 6.1, duration: 2.3 },
  transition: { start: 8.35, duration: 1.7 },
} as const;

/** Total runtime of the preloader, including the hand-off to the hero. */
export const TOTAL_DURATION = T.transition.start + T.transition.duration;

/** Per-path stagger for the network draw-on, as specified: 120ms. */
export const EDGE_STAGGER = 0.12;

export const EASE = {
  /** Soft settle used for fades. */
  fade: "power2.out",
  /** Light streak: fast entry, long decelerating tail. */
  sweep: "power3.inOut",
  /** Orb inflation. */
  bloom: "power2.inOut",
  /** Orb collapse into the network root. */
  collapse: "power3.out",
  /** Counter: fast at first, crawling at the end. */
  count: "power2.out",
  /** Network expansion into the hero. */
  expand: "power2.inOut",
} as const;

/** Final value of the impact counter. */
export const COUNTER_TARGET = 248392;

export const MISSION_WORDS = ["Detect.", "Act.", "Thrive."] as const;

/**
 * Deterministic PRNG. Particle scatter and pulse offsets must be identical on
 * the server and the client, so `Math.random` is off-limits.
 */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
