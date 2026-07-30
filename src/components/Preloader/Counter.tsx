import { COLORS } from "@/animations/constants";

interface Props {
  /** Optional caption under the number. Off by default, as in the reference. */
  label?: string;
  portrait?: boolean;
}

/**
 * Timeline 5's stage.
 *
 * The number is a single `<text>` anchored at its middle with tabular figures,
 * so the timeline can rewrite `textContent` on every frame without the digits
 * shifting around underneath each other.
 *
 * It sits *behind* the mesh — the network lines cross in front of the numerals,
 * which is what gives the scene its depth in the reference.
 */
export default function Counter({ label, portrait = false }: Props) {
  const fontSize = portrait ? 118 : 148;

  return (
    <g data-counter opacity={0}>
      {/* Magenta bloom that rides the first moments of the count. */}
      <text
        data-counter-glow
        data-counter-value
        x={640}
        y={410}
        textAnchor="middle"
        fill={COLORS.magenta}
        fontSize={fontSize}
        filter="url(#ai-glow-lg)"
        opacity={0}
        className="font-display tabular-nums"
        aria-hidden="true"
      >
        0
      </text>

      <text
        data-counter-value
        x={640}
        y={410}
        textAnchor="middle"
        fill={COLORS.inkSoft}
        fontSize={fontSize}
        className="font-display tabular-nums"
      >
        0
      </text>

      {label ? (
        <text
          x={640}
          y={462}
          textAnchor="middle"
          fill={COLORS.inkSoft}
          fontSize={22}
          fontWeight={500}
          opacity={0.7}
          style={{ letterSpacing: "8px" }}
          className="font-sans"
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}
