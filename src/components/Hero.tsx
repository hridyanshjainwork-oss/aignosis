import { WORDMARK_GLYPHS } from "@/lib/logo-glyphs";
import { COLORS, MISSION_WORDS, SCENE } from "@/animations/constants";
import Network from "./Preloader/Network";

/**
 * The page the preloader hands off to.
 *
 * The backdrop carries the same mesh the preloader just drew, held static and
 * very faint. Timeline 7 expands the preloader's copy outward as this one fades
 * up underneath, so the two read as one continuous move rather than a cut.
 */
export default function Hero() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#F4F6F6]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 78% 86% at 50% 42%, #FFFFFF 0%, #EFF1F1 55%, #D8D9D9 100%)",
        }}
      />

      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox={`0 0 ${SCENE.width} ${SCENE.height}`}
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <g
          transform={`translate(${SCENE.centre.x} ${SCENE.centre.y}) scale(1.25) translate(${-SCENE.centre.x} ${-SCENE.centre.y})`}
        >
          <Network static idPrefix="hero" opacity={0.16} />
        </g>
      </svg>

      <div className="relative mx-auto flex min-h-dvh max-w-5xl flex-col items-center justify-center gap-10 px-6 text-center">
        <svg
          viewBox="329 280 639 215"
          className="h-auto w-full max-w-md"
          role="img"
          aria-label="Aignosis"
        >
          <g fill={COLORS.ink}>
            {WORDMARK_GLYPHS.map((glyph) => (
              <path key={glyph.id} d={glyph.d} />
            ))}
          </g>
          <text
            x={648}
            y={478}
            textAnchor="middle"
            fill={COLORS.ink}
            fontSize={27}
            fontWeight={600}
            style={{ letterSpacing: "10px" }}
            className="font-sans"
          >
            AI DIAGNOSTICS
          </text>
        </svg>

        <p className="font-display text-3xl text-[#4A1B33] sm:text-4xl">
          {MISSION_WORDS.join(" ")}
        </p>

        <p className="max-w-xl text-balance text-sm leading-relaxed text-[#4A1B33]/70 sm:text-base">
          Early screening, built on pattern recognition that keeps learning.
          248,392 signals analysed and counting.
        </p>

        <a
          href="#"
          className="rounded-full bg-[#33062B] px-7 py-3 text-sm font-medium tracking-wide text-white transition-colors hover:bg-[#4A1B33] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10FBE]"
        >
          Start a screening
        </a>
      </div>
    </main>
  );
}
