import { WORDMARK_TAIL } from "@/lib/logo-glyphs";
import { seededRandom } from "@/animations/constants";

const { x: ORIGIN_X, y: ORIGIN_Y } = WORDMARK_TAIL;

/** Resting radius of the orb, i.e. its size once it becomes the network root. */
export const ORB_RADIUS = 40;

interface Particle {
  id: number;
  rx: number;
  ry: number;
  dx: number;
  dy: number;
  angle: number;
  opacity: number;
}

/**
 * Particle shear, generated from a fixed seed.
 *
 * Server and client must produce byte-identical markup, so this uses a seeded
 * PRNG rather than `Math.random`.
 */
function buildParticles(count: number): Particle[] {
  const rand = seededRandom(0x41474e53);
  return Array.from({ length: count }, (_, id) => {
    // Biased into a rightward cone — the orb tears away from the wordmark and
    // throws its debris downstream.
    const angle = (rand() - 0.5) * 1.7;
    const distance = 45 + rand() * 380;
    const size = 1.0 + rand() * 2.8;
    return {
      id,
      rx: size * (1.5 + rand() * 2.0),
      ry: size * 0.56,
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance * 0.76,
      angle: (angle * 180) / Math.PI,
      opacity: 0.35 + rand() * 0.65,
    };
  });
}

const PARTICLES = buildParticles(110);

/**
 * Timeline 2's stage: the orb and the debris it sheds.
 *
 * Everything is concentric on the orb's origin so a single `scale` on the group
 * inflates the whole thing without any layout maths — the orb is only ever
 * moved with `transform`.
 */
export default function GlowOrb() {
  return (
    <>
      {/* Hidden states live in the markup, not in a `set()` at the head of a
          timeline that does not start until several seconds in. */}
      <g
        data-particles
        opacity={0}
        transform={`translate(${ORIGIN_X} ${ORIGIN_Y})`}
      >
        {PARTICLES.map((p) => (
          <ellipse
            key={p.id}
            data-particle
            data-dx={p.dx.toFixed(2)}
            data-dy={p.dy.toFixed(2)}
            cx={0}
            cy={0}
            rx={p.rx}
            ry={p.ry}
            fill="url(#ai-particle)"
            opacity={p.opacity}
            transform={`rotate(${p.angle.toFixed(2)})`}
          />
        ))}
      </g>

      <g data-orb opacity={0}>
        <circle
          data-orb-bloom
          cx={ORIGIN_X}
          cy={ORIGIN_Y}
          r={ORB_RADIUS * 2.6}
          fill="url(#ai-orb-bloom)"
        />
        <circle cx={ORIGIN_X} cy={ORIGIN_Y} r={ORB_RADIUS} fill="url(#ai-orb-body)" />
        <circle
          data-orb-core
          cx={ORIGIN_X}
          cy={ORIGIN_Y}
          r={ORB_RADIUS}
          fill="url(#ai-orb-core)"
          opacity={0}
        />
      </g>
    </>
  );
}
