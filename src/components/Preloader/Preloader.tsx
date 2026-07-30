"use client";

import { useEffect, useState, type ReactNode } from "react";

import { usePreloader } from "@/hooks/usePreloader";
import { SCENE } from "@/animations/constants";
import SceneDefs from "./SceneDefs";
import LogoReveal from "./LogoReveal";
import GlowOrb from "./GlowOrb";
import Network from "./Network";
import Counter from "./Counter";
import Mission from "./Mission";
import Transition from "./Transition";

const LANDSCAPE_VIEWBOX = `0 0 ${SCENE.width} ${SCENE.height}`;
/** Tighter frame for portrait screens, so the scene fills a phone properly. */
const PORTRAIT_VIEWBOX = "225 95 830 570";

/**
 * Portrait detection, resolved after mount.
 *
 * The first client render has to match the server's, so this starts `false` and
 * corrects itself in an effect — a one-frame change that happens while the
 * preloader is still fading up from nothing.
 */
function usePortrait() {
  const [portrait, setPortrait] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-aspect-ratio: 21/20)");
    const sync = () => setPortrait(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return portrait;
}

interface Props {
  /** The page underneath. Faded up by Timeline 7 and handed control at the end. */
  children: ReactNode;
  /** Playback rate. 1 is the reference timing (~9.7s end to end). */
  speed?: number;
  tagline?: string;
  counterLabel?: string;
  onComplete?: () => void;
}

/**
 * Orchestrates the seven timelines and the hand-off to the page.
 *
 * The hero is mounted from the very first frame — underneath the preloader,
 * transparent and inert — so the crossfade has something real to cross into and
 * the browser has already done the work of laying it out. Once the master
 * timeline finishes, the preloader unmounts and the hero takes pointer events.
 */
export default function Preloader({
  children,
  speed = 1,
  tagline,
  counterLabel,
  onComplete,
}: Props) {
  const { rootRef, heroRef, isDone, skip } = usePreloader({ speed, onComplete });
  const portrait = usePortrait();

  return (
    <>
      <div
        ref={heroRef}
        className={isDone ? undefined : "pointer-events-none"}
        style={isDone ? undefined : { opacity: 0 }}
        aria-hidden={isDone ? undefined : true}
        inert={!isDone}
      >
        {children}
      </div>

      {isDone ? null : (
        <div
          ref={rootRef}
          data-preloader
          role="status"
          aria-label="Loading Aignosis"
          className="fixed inset-0 z-50 overflow-hidden"
          style={{
            background:
              "radial-gradient(ellipse 60% 70% at 50% 43%, #F4F6F6 0%, #DEDFDF 50%, #BEBEBE 100%)",
          }}
        >
          {/* Floor bounce — comes up as the camera pulls back off the orb. */}
          <div
            data-floor
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[26%] opacity-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.92) 46%, rgba(255,255,255,0) 100%)",
            }}
          />

          <svg
            data-scene
            className="absolute inset-0 h-full w-full"
            viewBox={portrait ? PORTRAIT_VIEWBOX : LANDSCAPE_VIEWBOX}
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
            focusable="false"
          >
            <SceneDefs />
            <g data-camera>
              <LogoReveal tagline={tagline} />
              <Counter label={counterLabel} portrait={portrait} />
              <Network />
              <GlowOrb />
              <Mission portrait={portrait} />
            </g>
          </svg>

          <Transition />

          <button
            type="button"
            onClick={skip}
            className="absolute bottom-6 right-6 rounded-full border border-[#33062B]/15 px-4 py-2 text-xs font-medium tracking-widest text-[#33062B]/55 transition-colors hover:border-[#33062B]/35 hover:text-[#33062B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10FBE]"
          >
            SKIP
          </button>
        </div>
      )}
    </>
  );
}
