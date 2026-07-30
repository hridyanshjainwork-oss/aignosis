# Aignosis preloader

A vector preloader that reveals the Aignosis wordmark, tears the light off it
into an orb, lets the orb draw a neural network, counts to 248,392, states the
mission, and hands the page over to the hero — built to match the reference
animation frame for frame.

Next.js 15 · React 19 · TypeScript · Tailwind v4 · GSAP. No Lottie, no canvas,
no raster assets, no webfont downloads.

```
npm install
npm run dev        # http://localhost:3000
npm run build
npm run assets     # regenerate public/logo.svg and public/network.svg
```

## The seven timelines

Each timeline is built in isolation by a factory in `src/animations/`, then
dropped onto a master timeline at an absolute position taken from the `T` table
in `src/animations/constants.ts`. Any one of them can be re-timed, replaced or
deleted without touching the others — the table is the only shared contract.

| # | Timeline | Starts | What happens |
|---|----------|--------|--------------|
| 1 | `logoTimeline` | 0.00s | Wordmark fades up; a magenta comet sweeps left to right across it |
| 2 | `orbTimeline` | 1.75s | The glow detaches at the wordmark's tail, inflates into an orb, sheds particles, dissolves the logo; the camera tracks it |
| 3 | `networkTimeline` | 3.60s | The orb draws the mesh outward, 120ms per ring, via `stroke-dashoffset` |
| 4 | `createPulseTimeline` | 4.30s | Nodes breathe on an offset cycle |
| 5 | `counterTimeline` | 4.00s | 0 → 248,392 on a decelerating curve |
| 6 | `missionTimeline` | 6.10s | Detect. Act. Thrive. — each word fades in independently with its own bloom |
| 7 | `transitionTimeline` | 8.35s | The mesh expands past the frame, a veil washes the scene flat, the hero crosses in |

Total runtime is about 9.7 seconds, matching the reference. `<Preloader speed={1.6}>`
compresses the whole thing without changing any of the internal relationships.

## How it is put together

**Components are inert.** `src/components/Preloader/*` render geometry and
`data-*` hooks and nothing else. The timelines reach them through a
`gsap.context` selector scoped to the preloader root, so no component imports
GSAP and no timeline imports a component.

**One coordinate space.** Everything lives in a 1280×720 viewBox. The backdrop
and floor are full-bleed CSS gradients so they cover any viewport; the vector
scene is a `xMidYMid meet` SVG so nothing is ever cropped. Portrait screens get
a tighter viewBox and a stacked mission layout.

**The wordmark is real path data.** `src/lib/logo-glyphs.ts` holds the
"Aignosis" outlines, so the lockup renders identically everywhere with no font
to load and no layout shift to wait for.

**The mesh has one source of truth.** `src/lib/network-data.ts` holds the nodes
and edges, computes each one's hop distance from the orb, and orients every edge
to point away from it — which is what makes the lines grow *out of* the orb
rather than merely appearing. The inline SVG, the hero's backdrop copy and the
generated `public/network.svg` all read from it.

**Draw-on needs no measurement.** Every edge carries `pathLength="1"` and
`stroke-dasharray="1"`, so drawing it is a 1 → 0 tween of `stroke-dashoffset`
that stays correct at any viewport size, with no `getTotalLength()` and nothing
to recompute on resize.

## Performance

Only `opacity`, `transform`, `filter` and `stroke-dashoffset` are animated;
nothing touches `width`, `height`, `top` or `left`. Glows are radial gradients
rather than blur filters wherever a gradient will do, because a gradient is a
static paint and an animated `feGaussianBlur` re-runs the filter graph every
tick.

Measured against a production build in headless Chromium at 1280×720: median
frame time is 16.7ms — a full 60fps — in every second of the sequence.

Three findings from that profiling are worth knowing before editing:

- **Fading a group is not the same as removing it.** Elements left at
  `opacity: 0` are still rasterised. The particle cloud (over a hundred
  gradient-filled ellipses) cost frames for six seconds after it was invisible.
  Fades that are final use `autoAlpha`, which also flips `visibility`.
- **Don't crossfade two live SVG scenes.** Timeline 7 retires the preloader's
  scene behind the veil *before* the preloader itself dissolves, so the
  crossfade only ever composites flat gradient layers.
- **Blur is the expensive one.** Blurring the wordmark as it dissolved put eight
  simultaneous filters in the middle of the orb's largest frames; the letters
  drift toward the orb instead.

## Accessibility

`prefers-reduced-motion: reduce` skips the choreography, holds each stage
briefly and lands on the hero in about three seconds. A skip control sits bottom
right and Escape does the same. The hero is mounted from the first frame —
transparent, `inert` and `aria-hidden` — so the crossfade has something real to
cross into; pointer events turn on only once the fade is finished, and the
preloader unmounts last.

## Layout

```
src/
  animations/     constants.ts, types.ts, and one factory per timeline
  components/
    Hero.tsx
    Preloader/    Preloader, LogoReveal, GlowOrb, Network,
                  Counter, Mission, Transition, SceneDefs
  hooks/          usePreloader.ts — master timeline and lifecycle
  lib/            logo-glyphs.ts, network-data.ts
public/           logo.svg, network.svg  (generated — npm run assets)
```
