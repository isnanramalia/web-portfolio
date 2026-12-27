"use client";

import React, { useEffect, useRef, useState } from "react";
import { playSound } from "@/lib/sound";

interface PawStamp {
  id: number;
  x: number;
  y: number;
  rotate: number;
  fading: boolean;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, [data-cursor="pointer"], .cursor-pointer';

function CutePawSvg({
  fill,
  stroke,
  innerShine,
  className,
}: {
  fill: string;
  stroke: string;
  innerShine?: string;
  className?: string;
}) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Cute plump 4-bean toe cluster */}
      <ellipse
        cx="9.2"
        cy="15.2"
        rx="3.1"
        ry="3.8"
        transform="rotate(-18 9.2 15.2)"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.7"
      />
      <ellipse
        cx="14.9"
        cy="10.4"
        rx="3.2"
        ry="4.1"
        transform="rotate(-6 14.9 10.4)"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.7"
      />
      <ellipse
        cx="21.5"
        cy="10.6"
        rx="3.2"
        ry="4.1"
        transform="rotate(8 21.5 10.6)"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.7"
      />
      <ellipse
        cx="26.8"
        cy="15.6"
        rx="3.0"
        ry="3.7"
        transform="rotate(20 26.8 15.6)"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.7"
      />

      {/* Plump rounded heart-bean main pad */}
      <path
        d="M18 16.6C13.6 16.6 10.1 20.1 10.1 24.1C10.1 26.9 12.1 28.6 14.7 28.6C16.1 28.6 17.1 27.9 18 27.9C18.9 27.9 19.9 28.6 21.3 28.6C23.9 28.6 25.9 26.9 25.9 24.1C25.9 20.1 22.4 16.6 18 16.6Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />

      {/* Soft glossy inner shine highlight */}
      {innerShine && (
        <>
          <ellipse
            cx="15.4"
            cy="21.2"
            rx="2.3"
            ry="1.2"
            transform="rotate(-18 15.4 21.2)"
            fill={innerShine}
          />
          <circle cx="14.2" cy="8.9" r="0.9" fill={innerShine} />
          <circle cx="20.8" cy="9.1" r="0.9" fill={innerShine} />
        </>
      )}
    </svg>
  );
}

/**
 * Custom cute Cat Paw cursor replacing the default desktop OS cursor.
 * - Solid monochrome ink normally; translucent liquid-glass on interactive hover.
 * - Clicking empty space stamps a fading paw print decal (no ripple circle).
 * - Velocity tilt & squash-stretch click animation for playful feedback.
 */
export function CustomCursor() {
  const pawRef = useRef<HTMLDivElement>(null);
  const lastXRef = useRef<number | null>(null);
  const tiltTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stampIdRef = useRef(0);

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [inVinesZone, setInVinesZone] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [tilt, setTilt] = useState(-14);
  const [stamps, setStamps] = useState<PawStamp[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(pointer: fine)");
    if (!finePointer.matches) return;

    setEnabled(true);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (pawRef.current) {
        pawRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      setVisible(true);

      // Gentle playful tilt based on horizontal velocity
      if (!reducedMotion.matches && lastXRef.current !== null) {
        const dx = e.clientX - lastXRef.current;
        const clamped = Math.max(-14, Math.min(14, dx * 0.7));
        if (Math.abs(dx) > 1.5) {
          setTilt(-14 + clamped);
          if (tiltTimerRef.current) clearTimeout(tiltTimerRef.current);
          tiltTimerRef.current = setTimeout(() => setTilt(-14), 130);
        }
      }
      lastXRef.current = e.clientX;

      const target = e.target as HTMLElement | null;
      setInVinesZone(Boolean(target?.closest('[data-boo-hide-zone="vines"]')));
      setIsHovering(Boolean(target?.closest(INTERACTIVE_SELECTOR)));
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      setIsPressed(true);

      const target = e.target as HTMLElement | null;
      const hitInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
      const hitVines = Boolean(target?.closest('[data-boo-hide-zone="vines"]'));

      // Stamp a cute fading paw print pinned to document coordinates (scrolls with page)
      if (!hitInteractive && !hitVines && !reducedMotion.matches) {
        const id = ++stampIdRef.current;
        const rotate = -20 + Math.random() * 40;
        const x = e.pageX;
        const y = e.pageY;
        playSound("click");

        setStamps((prev) => [...prev.slice(-11), { id, x, y, rotate, fading: false }]);
        window.setTimeout(() => {
          setStamps((prev) =>
            prev.map((s) => (s.id === id ? { ...s, fading: true } : s)),
          );
        }, 120);
        window.setTimeout(() => {
          setStamps((prev) => prev.filter((s) => s.id !== id));
        }, 2300);
      }
    };

    const onUp = () => setIsPressed(false);
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      if (tiltTimerRef.current) clearTimeout(tiltTimerRef.current);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, []);

  if (!enabled) return null;

  const scaleX = isPressed ? 1.12 : isHovering ? 1.14 : 1;
  const scaleY = isPressed ? 0.84 : isHovering ? 1.14 : 1;
  const rotateDeg = isPressed ? tilt - 6 : tilt;

  return (
    <>
      {/* Fading paw print stamps pinned to the clicked page spot (scrolls with content) */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 z-10 pointer-events-none select-none"
      >
        {stamps.map((s) => (
          <div
            key={s.id}
            className="absolute top-0 left-0 pointer-events-none select-none"
            style={{
              transform: `translate3d(${s.x - 14}px, ${s.y - 14}px, 0) rotate(${s.rotate}deg) scale(${s.fading ? 0.92 : 1})`,
              opacity: s.fading ? 0 : 0.24,
              transition: s.fading
                ? "opacity 2100ms ease-out, transform 2100ms ease-out"
                : "opacity 100ms ease-out, transform 120ms ease-out",
            }}
          >
            <CutePawSvg
              fill="#111111"
              stroke="transparent"
              className="w-7 h-7"
            />
          </div>
        ))}
      </div>

      {/* Direct GPU-tracked Cursor: Cute Cat Paw default, Crisp Mini Arrow on interactive hover, hidden over vines */}
      <div
        ref={pawRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[9999] pointer-events-none will-change-transform"
        style={{
          opacity: visible && !inVinesZone ? 1 : 0,
          transition: "opacity 120ms ease-out",
        }}
      >
        {isHovering ? (
          /* Crisp 16px Figma/editorial mini arrow anchored at (0,0) hotspot */
          <svg
            width="16"
            height="16"
            viewBox="0 0 18 18"
            fill="none"
            className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)] transition-transform duration-150 ease-out"
            style={{
              transform: `scale(${isPressed ? 0.86 : 1})`,
              transformOrigin: "0 0",
            }}
          >
            <path
              d="M2 1.5L15 8.2L9.2 9.8L6.8 15.5L2 1.5Z"
              fill="#111111"
              stroke="#FFFFFF"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <div
            className="relative transition-transform duration-150 ease-out"
            style={{
              transform: `translate(-14px, -11px) rotate(${rotateDeg}deg) scale(${scaleX}, ${scaleY})`,
            }}
          >
            <CutePawSvg
              fill="#111111"
              stroke="#FFFFFF"
              innerShine="rgba(255, 255, 255, 0.28)"
              className="drop-shadow-[0_2px_5px_rgba(0,0,0,0.18)]"
            />
          </div>
        )}
      </div>
    </>
  );
}
