/**
 * Timeline 7's stage.
 *
 * A light veil that blooms out of the centre as the network expands past the
 * frame, washing the scene to the hero's background tone from the inside out.
 * The crossfade then lands on a flat colour instead of on a busy frame, which is
 * what removes the last hard edge from the hand-off.
 *
 * It is a full-bleed gradient layer rather than an SVG shape so it always covers
 * the viewport, whatever the scene's letterboxing is doing.
 */
export default function Transition() {
  return (
    <div
      data-veil
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 origin-center opacity-0"
      style={{
        background:
          "radial-gradient(circle at 50% 49%, rgba(255,255,255,0.94) 0%, rgba(250,250,250,0.78) 55%, rgba(242,242,242,0) 100%)",
      }}
    />
  );
}
