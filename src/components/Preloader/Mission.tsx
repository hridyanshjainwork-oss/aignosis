import { COLORS, MISSION_WORDS } from "@/animations/constants";

/** Horizontal layout — the three words read across the frame. */
const ROW = [
  { x: 368, y: 404 },
  { x: 640, y: 404 },
  { x: 916, y: 404 },
];

/** Portrait layout — stacked, so nothing runs off a phone screen. */
const STACK = [
  { x: 640, y: 268 },
  { x: 640, y: 396 },
  { x: 640, y: 524 },
];

interface Props {
  portrait?: boolean;
}

/**
 * Timeline 6's stage.
 *
 * Each word is its own `<g>` with its own bloom, so the timeline can fade them
 * in independently rather than staggering one shared tween — which is what lets
 * each word carry its own glow-up and settle on its own curve.
 */
export default function Mission({ portrait = false }: Props) {
  const layout = portrait ? STACK : ROW;
  const fontSize = portrait ? 96 : 84;

  return (
    <g data-mission>
      {MISSION_WORDS.map((word, i) => {
        const { x, y } = layout[i] ?? ROW[0];
        return (
          <g key={word} data-word opacity={0}>
            <text
              data-word-glow
              x={x}
              y={y}
              textAnchor="middle"
              fill={COLORS.magenta}
              fontSize={fontSize}
              filter="url(#ai-glow-lg)"
              opacity={0}
              className="font-display"
              aria-hidden="true"
            >
              {word}
            </text>
            <text
              x={x}
              y={y}
              textAnchor="middle"
              fill={COLORS.inkSoft}
              fontSize={fontSize}
              className="font-display"
            >
              {word}
            </text>
          </g>
        );
      })}
    </g>
  );
}
