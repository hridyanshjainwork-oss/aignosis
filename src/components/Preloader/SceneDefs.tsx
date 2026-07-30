import { COLORS } from "@/animations/constants";

/**
 * Every gradient and filter the scene paints with.
 *
 * Glows are radial gradients rather than blur filters wherever possible: a
 * gradient is a static paint the compositor can reuse frame to frame, whereas
 * an animated `feGaussianBlur` re-runs the filter graph on every tick. The two
 * blur filters that do exist are applied to elements whose geometry never
 * changes, so their output is cached.
 */
export default function SceneDefs() {
  return (
    <defs>
      {/* --- Sweep ----------------------------------------------------- */}
      <radialGradient id="ai-streak-core" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={COLORS.magentaCore} />
        <stop offset="35%" stopColor={COLORS.magentaHot} />
        <stop offset="100%" stopColor={COLORS.magenta} stopOpacity="0" />
      </radialGradient>

      <linearGradient id="ai-streak-tail" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor={COLORS.magenta} stopOpacity="0" />
        <stop offset="70%" stopColor={COLORS.magentaHot} stopOpacity="0.55" />
        <stop offset="100%" stopColor={COLORS.magentaCore} stopOpacity="0.95" />
      </linearGradient>

      <radialGradient id="ai-streak-bloom" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={COLORS.magentaHot} stopOpacity="0.5" />
        <stop offset="45%" stopColor={COLORS.magenta} stopOpacity="0.18" />
        <stop offset="100%" stopColor={COLORS.magenta} stopOpacity="0" />
      </radialGradient>

      {/* Reveals the lit copy of the wordmark wherever the sweep is. */}
      <radialGradient id="ai-sweep-mask-grad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </radialGradient>

      <mask id="ai-sweep-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="720">
        <ellipse
          data-sweep-mask
          cx={0}
          cy={360}
          rx={190}
          ry={130}
          opacity={0}
          fill="url(#ai-sweep-mask-grad)"
        />
      </mask>

      {/* --- Orb ------------------------------------------------------- */}
      <radialGradient id="ai-orb-body" cx="50%" cy="44%" r="52%">
        <stop offset="0%" stopColor="#FFC9FB" />
        <stop offset="18%" stopColor="#FC90F7" />
        <stop offset="38%" stopColor="#FB58E8" />
        <stop offset="58%" stopColor="#FA28DA" />
        <stop offset="78%" stopColor="#ED00C0" />
        <stop offset="93%" stopColor="#D2009E" />
        <stop offset="100%" stopColor="#C2008F" stopOpacity="0.45" />
      </radialGradient>

      <radialGradient id="ai-orb-core" cx="50%" cy="42%" r="42%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
        <stop offset="34%" stopColor={COLORS.magentaCore} stopOpacity="0.6" />
        <stop offset="100%" stopColor={COLORS.magentaHot} stopOpacity="0" />
      </radialGradient>

      <radialGradient id="ai-orb-bloom" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={COLORS.magenta} stopOpacity="0.55" />
        <stop offset="34%" stopColor={COLORS.magenta} stopOpacity="0.3" />
        <stop offset="70%" stopColor={COLORS.magentaDeep} stopOpacity="0.08" />
        <stop offset="100%" stopColor={COLORS.magentaDeep} stopOpacity="0" />
      </radialGradient>

      <radialGradient id="ai-particle" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={COLORS.magentaHot} />
        <stop offset="60%" stopColor={COLORS.magenta} stopOpacity="0.8" />
        <stop offset="100%" stopColor={COLORS.magentaDeep} stopOpacity="0" />
      </radialGradient>

      {/* --- Blurs ----------------------------------------------------- */}
      <filter id="ai-glow-sm" x="-30%" y="-60%" width="160%" height="220%">
        <feGaussianBlur stdDeviation="5" />
      </filter>

      <filter id="ai-glow-lg" x="-25%" y="-50%" width="150%" height="200%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
    </defs>
  );
}
