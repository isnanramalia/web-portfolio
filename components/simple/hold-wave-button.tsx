"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playSound } from "@/lib/sound";

interface HoldWaveButtonProps {
  label?: string;
  holdingLabel?: string;
  targetId?: string;
  durationMs?: number;
  className?: string;
}

const IDLE_HEIGHT_PCT = 6;
const FULL_HEIGHT_PCT = 118;

/**
 * Press-and-hold pill button with a rising soft sky-blue liquid wave fill.
 * Uses direct DOM height updates via ref (zero React re-render stalls or stale closures)
 * so the water rises seamlessly from 6% -> 100% and drains smoothly on early release.
 */
export function HoldWaveButton({
  label = "About me",
  holdingLabel = "Keep holding",
  targetId = "about",
  durationMs = 1250,
  className = "",
}: HoldWaveButtonProps) {
  const [holding, setHolding] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const liquidRef = useRef<HTMLSpanElement | null>(null);
  const progressRef = useRef(0); // 0 -> 1
  const rafRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const isHoldingRef = useRef(false);
  const completedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const applyProgress = useCallback((p: number) => {
    const clamped = Math.max(0, Math.min(1, p));
    progressRef.current = clamped;
    if (liquidRef.current) {
      const pct = IDLE_HEIGHT_PCT + clamped * (FULL_HEIGHT_PCT - IDLE_HEIGHT_PCT);
      liquidRef.current.style.height = `${pct.toFixed(2)}%`;
    }
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, []);

  const triggerNavigation = useCallback(() => {
    playSound("success");
    if (typeof window !== "undefined") {
      const nextUrl = `${window.location.pathname}#${targetId}`;
      window.history.replaceState(null, "", nextUrl);
    }
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
  }, [targetId]);

  const startDrain = useCallback(
    (delayMs = 0) => {
      const begin = () => {
        const drainStart = performance.now();
        const drainFrom = progressRef.current;
        const drainDuration = Math.max(180, drainFrom * 420);

        const drainTick = (now: number) => {
          if (isHoldingRef.current) return;
          const t = Math.min(1, (now - drainStart) / drainDuration);
          const eased = 1 - Math.pow(1 - t, 2.2);
          applyProgress(drainFrom * (1 - eased));
          if (t < 1) {
            rafRef.current = requestAnimationFrame(drainTick);
          } else {
            rafRef.current = null;
          }
        };

        rafRef.current = requestAnimationFrame(drainTick);
      };

      if (delayMs > 0) {
        resetTimerRef.current = window.setTimeout(begin, delayMs);
      } else {
        begin();
      }
    },
    [applyProgress],
  );

  const startHold = useCallback(() => {
    if (isHoldingRef.current) return;
    if (reducedMotion) {
      triggerNavigation();
      return;
    }

    stopLoop();
    completedRef.current = false;
    isHoldingRef.current = true;
    setHolding(true);
    playSound("click");

    const startTime = performance.now();
    const startProgress = progressRef.current;

    const tick = (now: number) => {
      if (!isHoldingRef.current) return;
      const elapsed = now - startTime;
      const next = Math.min(1, startProgress + elapsed / durationMs);
      applyProgress(next);

      if (next >= 1) {
        isHoldingRef.current = false;
        completedRef.current = true;
        rafRef.current = null;
        setHolding(false);
        triggerNavigation();
        startDrain(320);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyProgress, durationMs, reducedMotion, startDrain, stopLoop, triggerNavigation]);

  const releaseHold = useCallback(() => {
    if (!isHoldingRef.current) return;
    isHoldingRef.current = false;
    setHolding(false);
    stopLoop();

    if (!completedRef.current) {
      startDrain(0);
    }
  }, [startDrain, stopLoop]);

  useEffect(() => {
    return () => stopLoop();
  }, [stopLoop]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }
    startHold();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    releaseHold();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      startHold();
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      releaseHold();
    }
  };

  return (
    <button
      type="button"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={releaseHold}
      onLostPointerCapture={releaseHold}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      aria-label={`${label} (press and hold to scroll)`}
      title="Press & hold to jump to About me"
      className={`relative inline-flex items-center justify-center rounded-full bg-white/90 border border-black/10 text-[#111111] px-5 sm:px-6 py-3 min-w-[138px] text-[13.5px] sm:text-[14px] font-medium overflow-hidden select-none shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:border-black/20 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)] ${className}`}
      style={{ touchAction: "none" }}
    >
      {/* Rising soft sky-blue liquid wave layer (direct DOM height via ref) */}
      <span
        ref={liquidRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 will-change-[height]"
        style={{ height: `${IDLE_HEIGHT_PCT}%` }}
      >
        {/* Crest SVG wave gently undulating horizontally */}
        <motion.svg
          viewBox="0 0 240 24"
          preserveAspectRatio="none"
          className="absolute -top-[10px] left-0 w-[200%] h-[14px]"
          animate={reducedMotion ? { x: "0%" } : { x: ["0%", "-50%"] }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : {
                  duration: holding ? 1.6 : 4.6,
                  repeat: Infinity,
                  ease: "linear",
                }
          }
        >
          <path
            d="M0 12 Q 30 2, 60 12 T 120 12 T 180 12 T 240 12 L 240 24 L 0 24 Z"
            fill="rgba(186, 230, 253, 0.56)"
          />
        </motion.svg>

        {/* Liquid body fill matching the soft sky blue of Hero */}
        <span
          className="block w-full h-full"
          style={{
            background:
              "linear-gradient(180deg, rgba(186, 230, 253, 0.56) 0%, rgba(125, 211, 252, 0.68) 100%)",
          }}
        />
      </span>

      {/* Crossfading fixed-width label */}
      <span className="relative z-10 inline-flex items-center justify-center w-full whitespace-nowrap pointer-events-none">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={holding ? "holding" : "rest"}
            initial={{ opacity: 0, y: holding ? 4 : -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: holding ? -4 : 4 }}
            transition={{ duration: reducedMotion ? 0 : 0.14, ease: "easeOut" }}
          >
            {holding ? holdingLabel : label}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
