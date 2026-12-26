"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BooSprite } from "@/components/simple/boo-sprite";
import { useCatStage } from "@/hooks/use-cat-stage";
import type { BooPose, CatMode } from "@/lib/boo-types";
import { playSound } from "@/lib/sound";

interface BooStageProps {
  modalOpen?: boolean;
  toastActive?: boolean;
}

const ARIA_LABEL_BY_MODE: Record<CatMode, string> = {
  "door-entry": "Boo greeting you. Activate to tap paw.",
  compass: "Boo companion moving with your scroll. Activate to tap paw.",
  inspect: "Boo companion in inspector mode. Activate to tap paw.",
  "paw-tap": "Boo tapped a paw",
  nap: "Boo companion resting. Activate to wake.",
};

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function getBooBoxWidth(vw: number): number {
  if (vw < 640) return 96;
  if (vw < 1024) return 190;
  if (vw < 1280) return 224;
  return 248;
}

function getLaneX(side: "left" | "right", vw: number, booW: number): number {
  if (vw < 640) return 12;
  const leftEdge = 24;
  // Reserve right clearance so Boo never sits on top of the Sound toggle pill.
  const rightEdge = Math.max(leftEdge, vw - booW - 144);
  return side === "right" ? rightEdge : leftEdge;
}

/**
 * Prominent text-free Boo companion moving smoothly left <-> right along a
 * bottom viewport lane. All high-frequency motion runs in rAF via DOM refs
 * with delta clamped to <= 0.05s; React state only updates on pose/mode flips.
 */
export function BooStage({
  modalOpen = false,
  toastActive = false,
}: BooStageProps) {
  const {
    mode,
    metricsRef,
    companionVisible,
    reducedMotion,
    isMobile,
    escaped,
    triggerPoke,
  } = useCatStage();

  const shouldShow =
    companionVisible && !modalOpen && !(isMobile && toastActive);

  const [isWalking, setIsWalking] = useState(false);

  const laneWrapRef = useRef<HTMLDivElement>(null);
  const flipWrapRef = useRef<HTMLDivElement>(null);
  const tailRef = useRef<SVGGElement>(null);
  const pawRef = useRef<SVGGElement>(null);
  const frontLegRef = useRef<SVGGElement>(null);
  const backLegRef = useRef<SVGGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const zzzRef = useRef<SVGGElement>(null);

  const modeRef = useRef<CatMode>(mode);
  const prevModeRef = useRef<CatMode>(mode);
  const reducedRef = useRef(reducedMotion);
  const mobileRef = useRef(isMobile);
  const escapedRef = useRef(escaped);
  const hoverSelfRef = useRef(false);
  const isWalkingRef = useRef(false);

  const currentXRef = useRef(24);
  const currentYRef = useRef(0);
  const currentRotRef = useRef(0);
  const currentScaleRef = useRef(1);
  const facingScaleXRef = useRef(1);
  const tailAngleRef = useRef(0);
  const pawAngleRef = useRef(0);
  const wakeBoostRef = useRef(0);
  const pokeImpulseRef = useRef(0);
  const phaseRef = useRef(0);
  const lastTimeRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (prevModeRef.current === "nap" && mode !== "nap") {
      wakeBoostRef.current = 1;
    }
    prevModeRef.current = mode;
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    reducedRef.current = reducedMotion;
    mobileRef.current = isMobile;
    escapedRef.current = escaped;
  }, [reducedMotion, isMobile, escaped]);

  useEffect(() => {
    if (!shouldShow || typeof window === "undefined") {
      isWalkingRef.current = false;
      setIsWalking(false);
      return;
    }

    const vwInit = window.innerWidth;
    const wInit = getBooBoxWidth(vwInit);
    currentXRef.current = getLaneX(metricsRef.current.targetSide, vwInit, wInit);
    lastTimeRef.current = performance.now();

    const applyDom = () => {
      if (laneWrapRef.current) {
        laneWrapRef.current.style.transform =
          `translate3d(${currentXRef.current.toFixed(1)}px, ${currentYRef.current.toFixed(2)}px, 0) ` +
          `rotate(${currentRotRef.current.toFixed(2)}deg) scale(${currentScaleRef.current.toFixed(3)})`;
      }
      if (flipWrapRef.current) {
        flipWrapRef.current.style.transform = `scaleX(${facingScaleXRef.current.toFixed(3)})`;
      }
      if (tailRef.current) {
        tailRef.current.style.transform = `rotate(${tailAngleRef.current.toFixed(2)}deg)`;
      }
      if (pawRef.current) {
        pawRef.current.style.transform = `rotate(${pawAngleRef.current.toFixed(2)}deg)`;
      }
    };

    const tick = (now: number) => {
      const rawDelta = Math.max(0, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;
      const delta = Math.min(rawDelta, 0.05);

      const vw = window.innerWidth;
      const booW = getBooBoxWidth(vw);
      const currentMode = modeRef.current;
      const mobile = mobileRef.current;
      const reduced = reducedRef.current;
      const escapedNow = escapedRef.current;

      const targetSide = mobile
        ? "left"
        : currentMode === "inspect"
          ? "left"
          : metricsRef.current.targetSide;
      const targetX = getLaneX(targetSide, vw, booW);

      if (reduced || escapedNow) {
        currentXRef.current = targetX;
        currentYRef.current = currentMode === "nap" ? 3.5 : 0;
        currentRotRef.current = 0;
        currentScaleRef.current = currentMode === "nap" ? 0.95 : currentMode === "inspect" ? 0.86 : 1;
        facingScaleXRef.current = 1;
        tailAngleRef.current = 0;
        pawAngleRef.current = 0;
        pokeImpulseRef.current = 0;
        wakeBoostRef.current = 0;
        if (isWalkingRef.current) {
          isWalkingRef.current = false;
          setIsWalking(false);
        }
        applyDom();
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      phaseRef.current += delta;
      const velocity = metricsRef.current.scrollVelocity;
      const speed = clamp(Math.abs(velocity), 0, 2.2);
      const dir = velocity === 0 ? 1 : Math.sign(velocity);

      const dist = targetX - currentXRef.current;
      const wantsTravel =
        !mobile &&
        currentMode !== "paw-tap" &&
        currentMode !== "nap" &&
        Math.abs(dist) > 18;

      if (wantsTravel !== isWalkingRef.current) {
        isWalkingRef.current = wantsTravel;
        setIsWalking(wantsTravel);
      }

      // Smooth horizontal locomotion across left/right lanes
      const travelLambda = currentMode === "inspect" ? 4.2 : 2.35;
      currentXRef.current = damp(currentXRef.current, targetX, travelLambda, delta);

      let targetY = 0;
      let targetRot = 0;
      let targetScale = 1;
      let targetScaleX = 1;
      let targetTail = 0;
      let targetPaw = 0;

      if (wantsTravel) {
        const stride = Math.sin(phaseRef.current * 9.5);
        targetScaleX = dist >= 0 ? 1 : -1;
        targetY = -Math.abs(stride) * 6.5;
        targetRot = (dist >= 0 ? 1 : -1) * 1.8;
        targetTail = Math.sin(phaseRef.current * 7.2) * 12;

        if (frontLegRef.current) {
          frontLegRef.current.style.transform = `rotate(${(stride * 13).toFixed(2)}deg)`;
        }
        if (backLegRef.current) {
          backLegRef.current.style.transform = `rotate(${(-stride * 13).toFixed(2)}deg)`;
        }
      } else {
        if (frontLegRef.current) frontLegRef.current.style.transform = "rotate(0deg)";
        if (backLegRef.current) backLegRef.current.style.transform = "rotate(0deg)";

        if (currentMode === "door-entry") {
          targetScaleX = 1;
          targetY = Math.sin(phaseRef.current * 3.8) * 2;
          targetPaw = Math.sin(phaseRef.current * 6.8) * 12;
          targetTail = Math.sin(phaseRef.current * 3.4) * 7;
        } else if (currentMode === "compass") {
          targetScaleX = targetSide === "right" ? -1 : 1;
          targetY = mobile ? 0 : Math.sin(phaseRef.current * (2.6 + speed * 2.2)) * (1 + speed * 1.8);
          targetRot = clamp(velocity * 3.2, -5, 5);
          targetTail =
            dir * (5 + speed * 9) +
            Math.sin(phaseRef.current * (3.6 + speed * 4.8)) * (6 + speed * 8);
        } else if (currentMode === "inspect") {
          targetScaleX = 1;
          targetScale = mobile ? 0.94 : 0.85;
          targetY = 4;
          targetRot = -1.6;
          targetTail = Math.sin(phaseRef.current * 2.6) * 5;
        } else if (currentMode === "paw-tap") {
          targetScaleX = targetSide === "right" ? -1 : 1;
          const bounce = Math.sin(phaseRef.current * 14) * pokeImpulseRef.current;
          targetY = -9 * pokeImpulseRef.current + bounce * 3;
          targetScale = 1 + 0.065 * pokeImpulseRef.current;
          targetRot = -3.2 * pokeImpulseRef.current;
          targetPaw = -14 * pokeImpulseRef.current + Math.sin(phaseRef.current * 18) * 11 * pokeImpulseRef.current;
          targetTail = Math.sin(phaseRef.current * 9) * 11;
        } else if (currentMode === "nap") {
          targetScaleX = 1;
          targetY = 3.5;
          targetScale = 0.95;
          targetRot = -1;
          targetTail = 0;
          if (zzzRef.current) {
            const floatY = Math.sin(phaseRef.current * 1.8) * 4;
            zzzRef.current.style.transform = `translate3d(0, ${floatY.toFixed(1)}px, 0)`;
          }
        }
      }

      if (hoverSelfRef.current && currentMode !== "nap") {
        targetY -= 4;
        targetScale *= 1.035;
        targetTail += Math.sin(phaseRef.current * 10) * 6;
      }

      pokeImpulseRef.current = damp(pokeImpulseRef.current, 0, 5.2, delta);
      wakeBoostRef.current = damp(wakeBoostRef.current, 0, 6.0, delta);

      const lambda = currentMode === "nap" ? 4.5 : 8.5 + wakeBoostRef.current * 7.5;
      const tailLambda = currentMode === "compass" ? 11 : 7.5;

      currentYRef.current = damp(currentYRef.current, targetY, lambda, delta);
      currentRotRef.current = damp(currentRotRef.current, targetRot, lambda, delta);
      currentScaleRef.current = damp(currentScaleRef.current, targetScale, lambda, delta);
      facingScaleXRef.current = damp(facingScaleXRef.current, targetScaleX, 12, delta);
      tailAngleRef.current = damp(tailAngleRef.current, targetTail, tailLambda, delta);
      pawAngleRef.current = damp(pawAngleRef.current, targetPaw, 13, delta);

      applyDom();
      rafRef.current = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        lastTimeRef.current = performance.now();
      }
    };

    applyDom();
    rafRef.current = requestAnimationFrame(tick);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      hoverSelfRef.current = false;
      isWalkingRef.current = false;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [shouldShow, metricsRef]);

  const activePose: BooPose = isWalking
    ? "walk"
    : mode === "door-entry"
      ? "greet"
      : mode === "compass"
        ? "walk"
        : mode === "inspect"
          ? "inspect"
          : mode === "paw-tap"
            ? "paw-tap"
            : "nap";

  const handleActivate = () => {
    pokeImpulseRef.current = 1;
    playSound("paw");
    triggerPoke();
  };

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          key="boo-stage"
          initial={
            reducedMotion || escaped ? { opacity: 0 } : { opacity: 0, y: 18 }
          }
          animate={{ opacity: 1, y: 0 }}
          exit={
            reducedMotion || escaped ? { opacity: 0 } : { opacity: 0, y: 14 }
          }
          transition={{
            duration: reducedMotion || escaped ? 0.14 : 0.3,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="fixed inset-x-0 bottom-2 sm:bottom-3 z-40 pointer-events-none"
        >
          <div
            ref={laneWrapRef}
            className="w-fit will-change-transform origin-bottom pointer-events-none"
          >
            <button
              type="button"
              onClick={handleActivate}
              onPointerEnter={() => {
                if (!isMobile) hoverSelfRef.current = true;
              }}
              onPointerLeave={() => {
                hoverSelfRef.current = false;
              }}
              aria-label={ARIA_LABEL_BY_MODE[mode]}
              data-cat-mode={mode}
              className="pointer-events-auto cursor-pointer min-w-[44px] min-h-[44px] w-[96px] sm:w-[190px] lg:w-[224px] xl:w-[248px] rounded-3xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)] drop-shadow-[0_12px_24px_rgba(0,0,0,0.09)]"
            >
              <div
                ref={flipWrapRef}
                style={{ transformOrigin: "center bottom" }}
                className="will-change-transform"
              >
                <BooSprite
                  pose={activePose}
                  tailRef={tailRef}
                  pawRef={pawRef}
                  frontLegRef={frontLegRef}
                  backLegRef={backLegRef}
                  headRef={headRef}
                  zzzRef={zzzRef}
                />
              </div>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
