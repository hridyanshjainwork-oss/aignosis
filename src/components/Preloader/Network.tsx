import { NETWORK_EDGES, NETWORK_NODES, NODE_RING } from "@/lib/network-data";
import { COLORS } from "@/animations/constants";

interface Props {
  /** Static, non-animated variant — used as the hero backdrop. */
  static?: boolean;
  opacity?: number;
  /**
   * Prefix for this instance's gradient ids. The preloader and the hero both
   * render a mesh at the same time, and duplicate ids in one document are both
   * invalid and ambiguous to resolve.
   */
  idPrefix?: string;
}

/**
 * Timelines 3 and 4's stage.
 *
 * Each edge carries `pathLength="1"` and `stroke-dasharray="1"`, which turns
 * "draw this line on" into a plain 1 → 0 tween of `stroke-dashoffset` that stays
 * correct at any viewport size — no `getTotalLength()`, no re-measuring on
 * resize. `data-ring` records how many hops from the orb each element sits, and
 * the timeline reads it back to stagger the reveal outward.
 */
export default function Network({
  static: isStatic = false,
  opacity,
  idPrefix = "ai",
}: Props) {
  const bodyId = `${idPrefix}-node-body`;
  const haloId = `${idPrefix}-node-halo`;

  return (
    <g data-network={isStatic ? undefined : true} opacity={opacity}>
      <defs>
        <radialGradient id={bodyId} cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#FFB3F7" />
          <stop offset="45%" stopColor="#F724D2" />
          <stop offset="100%" stopColor="#C1009A" />
        </radialGradient>
        {isStatic ? null : (
          <radialGradient id={haloId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={COLORS.magenta} stopOpacity="0.5" />
            <stop offset="40%" stopColor={COLORS.magenta} stopOpacity="0.22" />
            <stop offset="100%" stopColor={COLORS.magenta} stopOpacity="0" />
          </radialGradient>
        )}
      </defs>

      <g
        data-edges
        fill="none"
        stroke={COLORS.edge}
        strokeWidth={1.5}
        strokeLinecap="round"
      >
        {NETWORK_EDGES.map((edge) => (
          <path
            key={edge.id}
            data-edge={isStatic ? undefined : true}
            data-ring={edge.ring}
            d={edge.d}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={isStatic ? 0 : 1}
            opacity={0.62}
          />
        ))}
      </g>

      <g data-nodes>
        {NETWORK_NODES.map((node) => (
          <g
            key={node.id}
            data-node={isStatic ? undefined : true}
            data-ring={NODE_RING[node.id] ?? 1}
            transform={`translate(${node.x} ${node.y})`}
            opacity={isStatic ? 1 : 0}
          >
            {/* The halo is what the pulse animates. The static backdrop copy
                sits at low opacity where it reads as nothing but still costs a
                large gradient fill per node, so it goes without. */}
            {isStatic ? null : (
              <circle data-node-halo r={node.r * 3.4} fill={`url(#${haloId})`} opacity={0.6} />
            )}
            <circle r={node.r} fill={`url(#${bodyId})`} />
            <circle
              data-node-core={isStatic ? undefined : true}
              r={node.r * 0.46}
              fill={COLORS.magentaCore}
              opacity={0.95}
            />
          </g>
        ))}
      </g>
    </g>
  );
}
