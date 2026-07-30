import { WORDMARK_GLYPHS } from "@/lib/logo-glyphs";
import { COLORS } from "@/animations/constants";

/** The wordmark outlines, reused for both the ink copy and the lit copy. */
function Glyphs() {
  return (
    <>
      {WORDMARK_GLYPHS.map((glyph) => (
        <path key={glyph.id} d={glyph.d} />
      ))}
    </>
  );
}

interface Props {
  tagline?: string;
}

/**
 * Timeline 1's stage.
 *
 * Three layers sit on top of each other:
 *  1. the wordmark in ink,
 *  2. a magenta copy of the same outlines, revealed through a moving mask so
 *     the sweep appears to travel *through* the letters,
 *  3. the free-floating comet that casts the sweep.
 *
 * The component itself is inert — it only lays out geometry and exposes the
 * `data-*` hooks the timelines animate.
 */
export default function LogoReveal({ tagline = "AI DIAGNOSTICS" }: Props) {
  return (
    <g data-logo>
      <g data-wordmark fill={COLORS.ink}>
        <Glyphs />
      </g>

      <text
        data-tagline
        x={648}
        y={478}
        textAnchor="middle"
        fill={COLORS.ink}
        fontSize={27}
        fontWeight={600}
        style={{ letterSpacing: "10px" }}
        className="font-sans"
      >
        {tagline}
      </text>

      {/* The lit letterforms, clipped to wherever the sweep currently is. */}
      <g data-logo-hot mask="url(#ai-sweep-mask)">
        <g fill={COLORS.magentaHot} filter="url(#ai-glow-sm)">
          <Glyphs />
        </g>
        <g fill={COLORS.magentaCore}>
          <Glyphs />
        </g>
      </g>

      {/* The comet itself: a bright head with a tail trailing behind it. The
          blur is what stops the tail reading as a drawn bar. */}
      <g data-sweep opacity={0} style={{ mixBlendMode: "multiply" }}>
        <ellipse
          data-sweep-bloom
          cx={-40}
          cy={360}
          rx={210}
          ry={62}
          fill="url(#ai-streak-bloom)"
        />
        <g filter="url(#ai-glow-sm)">
          <ellipse
            data-sweep-tail
            cx={-175}
            cy={360}
            rx={290}
            ry={13}
            fill="url(#ai-streak-tail)"
            style={{ transformOrigin: "100% 50%" }}
          />
          <ellipse cx={0} cy={360} rx={84} ry={9} fill="url(#ai-streak-core)" />
        </g>
      </g>
    </g>
  );
}
