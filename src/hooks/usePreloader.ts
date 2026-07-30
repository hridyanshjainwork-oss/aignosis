"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

import { T, TOTAL_DURATION } from "@/animations/constants";
import { createLogoTimeline } from "@/animations/logoTimeline";
import { createOrbTimeline } from "@/animations/orbTimeline";
import {
  createNetworkTimeline,
  createPulseTimeline,
} from "@/animations/networkTimeline";
import { createCounterTimeline } from "@/animations/counterTimeline";
import { createMissionTimeline } from "@/animations/missionTimeline";
import {
  createTransitionTimeline,
  HANDOFF_AT,
} from "@/animations/transitionTimeline";
import type { TimelineContext } from "@/animations/types";

/** `useLayoutEffect` warns during SSR; on the server there is nothing to lay out. */
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type PreloaderStage = "running" | "handing-off" | "done";

interface Options {
  /** Playback rate for the whole sequence. 1 is the reference timing (~9.7s). */
  speed?: number;
  /** Fired once the preloader is fully out of the way. */
  onComplete?: () => void;
}

export interface PreloaderState {
  rootRef: React.RefObject<HTMLDivElement | null>;
  heroRef: React.RefObject<HTMLDivElement | null>;
  stage: PreloaderStage;
  /** True once the hero owns the page: preloader unmounted, pointer events on. */
  isDone: boolean;
  /** Jump straight to the end — wired to the skip control and to Escape. */
  skip: () => void;
}

/**
 * Owns the master timeline and the preloader lifecycle.
 *
 * The seven timelines are built independently and dropped onto a master at
 * absolute positions from the `T` table, which is what keeps them composable:
 * any one of them can be re-timed or replaced without touching the others.
 *
 * Hand-off order is deliberate — preloader opacity down and hero opacity up run
 * together on the same curve, pointer events flip only once the fade is over,
 * and the element is unmounted last.
 */
export function usePreloader({ speed = 1, onComplete }: Options = {}): PreloaderState {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const masterRef = useRef<gsap.core.Timeline | null>(null);
  const [stage, setStage] = useState<PreloaderStage>("running");

  const finish = useCallback(() => {
    setStage("done");
    onComplete?.();
  }, [onComplete]);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ctx = gsap.context((self) => {
      const q = self.selector as gsap.utils.SelectorFunc;
      const tlCtx: TimelineContext = { root, q, reducedMotion };

      const master = gsap.timeline({
        paused: true,
        onComplete: finish,
      });

      master
        .add(createLogoTimeline(tlCtx), T.logo.start)
        .add(createOrbTimeline(tlCtx), T.orb.start)
        .add(createNetworkTimeline(tlCtx), T.network.start)
        .add(createPulseTimeline(tlCtx), T.pulse.start)
        .add(createCounterTimeline(tlCtx), T.counter.start)
        .add(createMissionTimeline(tlCtx), T.mission.start)
        .add(createTransitionTimeline(tlCtx), T.transition.start);

      // Hero rises on the same curve the preloader falls on, so there is never
      // a frame where neither is on screen.
      //
      // Opacity only, deliberately. Scaling the hero meant re-rasterising a
      // full-viewport subtree — including its own backdrop mesh — on every frame
      // of the crossfade, which was the one place the sequence dropped below
      // 60fps. The push-in it was providing now comes from the preloader's
      // camera, which is already on its own layer.
      const hero = heroRef.current;
      if (hero) {
        master.fromTo(
          hero,
          { opacity: 0 },
          {
            opacity: 1,
            duration: reducedMotion ? 0.4 : 1.0,
            ease: "power2.inOut",
            onStart: () => setStage("handing-off"),
          },
          T.transition.start + (reducedMotion ? 0 : HANDOFF_AT),
        );
      }

      master.timeScale(reducedMotion ? 4 : speed);
      masterRef.current = master;

      if (process.env.NODE_ENV === "development") {
        // Lets `npm run dev` be scrubbed frame by frame against the reference.
        (window as unknown as Record<string, unknown>).__preloader = master;
      }

      master.play();
    }, root);

    return () => {
      masterRef.current = null;
      ctx.revert();
    };
  }, [speed, finish]);

  const skip = useCallback(() => {
    const master = masterRef.current;
    if (!master) return;
    // Race to the hand-off rather than cutting: the last stretch still crosses.
    gsap.to(master, {
      time: TOTAL_DURATION,
      duration: 0.5,
      ease: "power2.inOut",
      onComplete: () => master.progress(1),
    });
  }, []);

  useEffect(() => {
    if (stage === "done") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, skip]);

  return {
    rootRef,
    heroRef,
    stage,
    isDone: stage === "done",
    skip,
  };
}
