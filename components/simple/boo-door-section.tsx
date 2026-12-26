"use client";

import React, { useEffect, useRef, useState } from "react";
import { BooSprite } from "@/components/simple/boo-sprite";
import { BOO_ESCAPE_EVENT, type BooPose } from "@/lib/boo-types";
import { playSound } from "@/lib/sound";

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Section immediately after Hero hosting the arched 2.5D doorway.
 * Choreography (zero text, zero per-frame React re-render):
 *   1. Door swings open as user enters the section.
 *   2. Boo steps out facing sideways ("walk").
 *   3. Boo turns smoothly to face forward ("greet") before handing off to BooStage.
 */
export function BooDoorSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const doorPanelRef = useRef<HTMLDivElement>(null);
  const doorGlowRef = useRef<HTMLDivElement>(null);
  const floorGlowRef = useRef<HTMLDivElement>(null);
  const booWrapRef = useRef<HTMLDivElement>(null);
  const booTurnRef = useRef<HTMLDivElement>(null);
  const tailRef = useRef<SVGGElement>(null);
  const pawRef = useRef<SVGGElement>(null);
  const frontLegRef = useRef<SVGGElement>(null);
  const backLegRef = useRef<SVGGElement>(null);

  const [pose, setPose] = useState<BooPose>("walk");
  const poseRef = useRef<BooPose>("walk");
  const doorSoundPlayedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const targetPRef = useRef(0);
  const currentPRef = useRef(0);
  const walkPhaseRef = useRef(0);
  const lastTimeRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileMq = window.matchMedia("(max-width: 639px)");

    const setPoseIfChanged = (next: BooPose) => {
      if (poseRef.current !== next) {
        poseRef.current = next;
        setPose(next);
      }
    };

    const computeTargetProgress = () => {
      const el = sectionRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      const startTop = vh * 0.92;
      const endTop = vh * 0.14;
      return clamp01((startTop - rect.top) / Math.max(1, startTop - endTop));
    };

    const applyScene = (p: number) => {
      const reduced = motionMq.matches;
      const mobile = mobileMq.matches;
      const el = sectionRef.current;
      const vh = Math.max(1, window.innerHeight);
      const handedOff = el ? el.getBoundingClientRect().bottom <= vh * 0.66 : false;

      // 1. Door swings open between 0.08 -> 0.50
      const doorT = reduced
        ? p > 0.22
          ? 1
          : 0
        : easeOutCubic(clamp01((p - 0.08) / 0.42));

      if (doorPanelRef.current) {
        const angle = -doorT * (mobile ? 64 : 78);
        doorPanelRef.current.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
      }
      if (doorGlowRef.current) {
        doorGlowRef.current.style.opacity = (doorT * 0.96).toFixed(3);
      }
      if (floorGlowRef.current) {
        floorGlowRef.current.style.opacity = (doorT * 0.85).toFixed(3);
        floorGlowRef.current.style.transform = `scaleX(${(0.35 + doorT * 0.65).toFixed(3)})`;
      }

      if (doorT > 0.3 && !doorSoundPlayedRef.current) {
        doorSoundPlayedRef.current = true;
        playSound("door");
      } else if (doorT < 0.08) {
        doorSoundPlayedRef.current = false;
      }

      // 2. Boo emerges side-profile (0.20 -> 0.58)
      const walkT = reduced
        ? p > 0.22
          ? 1
          : 0
        : easeOutCubic(clamp01((p - 0.20) / 0.38));

      // 3. Boo turns forward (0.56 -> 0.72): scaleX squashes through 0 at 0.64
      const turnMid = 0.64;
      const turnHalf = 0.08;
      let turnScaleX = 1;

      if (reduced) {
        setPoseIfChanged("greet");
        turnScaleX = 1;
      } else if (p >= turnMid) {
        setPoseIfChanged("greet");
        const localT = clamp01((p - turnMid) / turnHalf);
        turnScaleX = 0.12 + easeOutCubic(localT) * 0.88;
      } else {
        setPoseIfChanged("walk");
        const localT = clamp01((turnMid - p) / turnHalf);
        turnScaleX = p < turnMid - turnHalf ? 1 : 0.12 + easeOutCubic(localT) * 0.88;
      }

      if (booWrapRef.current) {
        const emergeOpacity = p < 0.16 ? 0 : Math.min(1, (p - 0.16) / 0.12);
        const fadeForHandoff = handedOff ? 0 : 1;
        const opacity = emergeOpacity * fadeForHandoff;

        const maxSlideX = mobile ? 96 : 196;
        const slideX = walkT * maxSlideX;
        const strideBob =
          !reduced && poseRef.current === "walk" && walkT > 0.02 && walkT < 0.99
            ? -Math.abs(Math.sin(walkPhaseRef.current * 4.5)) * 7
            : 0;
        const scale = reduced ? 1 : 0.78 + walkT * 0.22;

        booWrapRef.current.style.opacity = opacity.toFixed(3);
        booWrapRef.current.style.transform = `translate3d(${slideX.toFixed(1)}px, ${strideBob.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      }

      if (booTurnRef.current) {
        booTurnRef.current.style.transform = `scaleX(${turnScaleX.toFixed(3)})`;
      }

      // Secondary SVG limb / tail animation while in door section
      if (!reduced) {
        const t = walkPhaseRef.current;
        if (poseRef.current === "walk") {
          const swing = Math.sin(t * 5.2) * (walkT > 0.03 ? 11 : 0);
          if (frontLegRef.current) {
            frontLegRef.current.style.transform = `rotate(${swing.toFixed(2)}deg)`;
          }
          if (backLegRef.current) {
            backLegRef.current.style.transform = `rotate(${(-swing).toFixed(2)}deg)`;
          }
          if (tailRef.current) {
            tailRef.current.style.transform = `rotate(${(Math.sin(t * 3.8) * 9).toFixed(2)}deg)`;
          }
        } else {
          if (pawRef.current) {
            const wave = Math.sin(t * 5.8) * 12;
            pawRef.current.style.transform = `rotate(${wave.toFixed(2)}deg)`;
          }
          if (tailRef.current) {
            tailRef.current.style.transform = `rotate(${(Math.sin(t * 2.8) * 7).toFixed(2)}deg)`;
          }
        }
      } else {
        if (frontLegRef.current) frontLegRef.current.style.transform = "rotate(0deg)";
        if (backLegRef.current) backLegRef.current.style.transform = "rotate(0deg)";
        if (pawRef.current) pawRef.current.style.transform = "rotate(0deg)";
        if (tailRef.current) tailRef.current.style.transform = "rotate(0deg)";
      }
    };

    const tick = (now: number) => {
      const rawDelta = Math.max(0, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;
      const delta = Math.min(rawDelta, 0.05);

      targetPRef.current = computeTargetProgress();

      if (motionMq.matches) {
        currentPRef.current = targetPRef.current;
      } else {
        const diff = targetPRef.current - currentPRef.current;
        currentPRef.current += diff * (1 - Math.exp(-9.5 * delta));
        if (Math.abs(diff) > 0.002) {
          walkPhaseRef.current += delta * (1.8 + Math.min(2.2, Math.abs(diff) * 12));
        } else {
          walkPhaseRef.current += delta * 0.9;
        }
      }

      applyScene(currentPRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };

    const onEscape = () => {
      const instant = computeTargetProgress();
      targetPRef.current = instant;
      currentPRef.current = instant;
      applyScene(instant);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        lastTimeRef.current = performance.now();
      }
    };

    lastTimeRef.current = performance.now();
    targetPRef.current = computeTargetProgress();
    currentPRef.current = targetPRef.current;
    applyScene(currentPRef.current);
    rafRef.current = requestAnimationFrame(tick);

    window.addEventListener(BOO_ESCAPE_EVENT, onEscape);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionMq.addEventListener("change", onEscape);
    mobileMq.addEventListener("change", onEscape);

    return () => {
      window.removeEventListener(BOO_ESCAPE_EVENT, onEscape);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionMq.removeEventListener("change", onEscape);
      mobileMq.removeEventListener("change", onEscape);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <section
      id="boo-door"
      ref={sectionRef}
      aria-label="Doorway entrance"
      className="arch-divider relative w-full py-12 sm:py-16 lg:py-20 px-5 sm:px-8 md:px-14 overflow-x-clip overflow-y-visible"
    >
      <div className="relative mx-auto w-full max-w-[820px] min-h-[260px] sm:min-h-[340px] lg:min-h-[380px] flex items-end justify-start pl-[6%] sm:pl-[14%] lg:pl-[16%]">
        {/* Architectural floor line tying door and Boo together */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[26px] h-[2.5px] bg-gradient-to-r from-transparent via-[#111111]/25 to-transparent"
        />

        {/* Warm doorway spill light cast across floor */}
        <div
          ref={floorGlowRef}
          aria-hidden="true"
          style={{ opacity: 0, transformOrigin: "left center" }}
          className="pointer-events-none absolute bottom-[8px] left-[16%] sm:left-[22%] w-[260px] sm:w-[400px] h-[34px] rounded-full bg-amber-200/45 blur-xl"
        />

        {/* Arched Doorway Frame (2.5D CSS Perspective, #111111 ink matching IsnaAvatar3D) */}
        <div
          aria-hidden="true"
          style={{ perspective: "1050px" }}
          className="relative w-[158px] h-[242px] sm:w-[206px] sm:h-[314px] lg:w-[228px] lg:h-[346px] mb-[26px] shrink-0"
        >
          {/* Outer arched molding */}
          <div className="absolute -inset-[10px] rounded-t-full border-[3px] border-[#111111] bg-[#FAFAFA] shadow-[0_14px_34px_rgba(0,0,0,0.06)]" />

          {/* Doorway opening cavity with warm cream glow */}
          <div className="relative w-full h-full rounded-t-full border-[3px] border-[#111111] bg-[#F4F4F5] overflow-hidden">
            <div
              ref={doorGlowRef}
              style={{ opacity: 0 }}
              className="absolute inset-0 bg-gradient-to-t from-amber-100 via-amber-50/95 to-white"
            />
            {/* Soft interior room baseboard line */}
            <div className="absolute inset-x-0 bottom-0 h-[18px] bg-amber-100/60 border-t-[2px] border-[#111111]/12" />
          </div>

          {/* Swinging arched door leaf hinged on LEFT */}
          <div
            ref={doorPanelRef}
            style={{
              transformOrigin: "left center",
              transformStyle: "preserve-3d",
              backfaceVisibility: "hidden",
            }}
            className="absolute inset-0 rounded-t-full bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_0_18px_rgba(0,0,0,0.07)] z-[2]"
          >
            {/* Upper arched recessed panel */}
            <div className="absolute inset-x-5 top-6 bottom-[46%] rounded-t-full rounded-b-md border-[2.4px] border-[#111111]/18 bg-[#FAFAFA]" />
            {/* Lower rectangular recessed panel */}
            <div className="absolute inset-x-5 top-[60%] bottom-6 rounded-md border-[2.4px] border-[#111111]/18 bg-[#FAFAFA]" />
            {/* Round minimalist knob */}
            <div className="absolute right-4 sm:right-5 top-[53%] -translate-y-1/2 w-5 h-5 sm:w-6 sm:h-6 rounded-full border-[2.8px] border-[#111111] bg-[#F5F5F4] shadow-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-[#111111]/25 ml-1 mt-1" />
            </div>
          </div>
        </div>

        {/* Boo emerging from doorway: side-profile ("walk") -> turn forward ("greet") */}
        <div
          ref={booWrapRef}
          style={{ opacity: 0, transformOrigin: "center bottom" }}
          className="pointer-events-none absolute left-[10%] sm:left-[18%] lg:left-[20%] bottom-[16px] w-[142px] sm:w-[228px] lg:w-[268px] z-[3] will-change-transform"
        >
          <div
            ref={booTurnRef}
            style={{ transformOrigin: "center bottom" }}
            className="will-change-transform"
          >
            <BooSprite
              pose={pose}
              tailRef={tailRef}
              pawRef={pawRef}
              frontLegRef={frontLegRef}
              backLegRef={backLegRef}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
