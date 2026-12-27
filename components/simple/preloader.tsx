"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

let hasShownInitialPreloader = false;

interface KeySpec {
  id: string;
  gx: number;
  gy: number;
  gw: number;
  gh: number;
  accent?: boolean;
}

/** 2:1 isometric projection matching a minimalist wireframe 60% keyboard */
function projectIso(gx: number, gy: number, gz = 0): [number, number] {
  const originX = 96;
  const originY = 82;
  const x = originX + (gx - gy * 0.85) * 14.2;
  const y = originY + (gx * 0.42 + gy * 0.62) * 10.6 - gz;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function buildKeyPolygon(
  gx: number,
  gy: number,
  gw: number,
  gh: number,
  pressOffset = 0,
) {
  const pad = 0.08;
  const x0 = gx + pad;
  const y0 = gy + pad;
  const x1 = gx + gw - pad;
  const y1 = gy + gh - pad;
  const topZ = 3.2 - pressOffset;
  const baseZ = 0;

  const p00 = projectIso(x0, y0, topZ);
  const p10 = projectIso(x1, y0, topZ);
  const p11 = projectIso(x1, y1, topZ);
  const p01 = projectIso(x0, y1, topZ);

  const b10 = projectIso(x1, y0, baseZ);
  const b11 = projectIso(x1, y1, baseZ);
  const b01 = projectIso(x0, y1, baseZ);

  return {
    top: `${p00[0]},${p00[1]} ${p10[0]},${p10[1]} ${p11[0]},${p11[1]} ${p01[0]},${p01[1]}`,
    frontSide: `${p01[0]},${p01[1]} ${p11[0]},${p11[1]} ${b11[0]},${b11[1]} ${b01[0]},${b01[1]}`,
    rightSide: `${p10[0]},${p10[1]} ${p11[0]},${p11[1]} ${b11[0]},${b11[1]} ${b10[0]},${b10[1]}`,
  };
}

function buildKeyboardLayout(): KeySpec[] {
  const keys: KeySpec[] = [];
  // Row 0: Number row (13x 1u + 2u Backspace)
  for (let c = 0; c < 13; c++) {
    keys.push({ id: `r0-${c}`, gx: c, gy: 0, gw: 1, gh: 1 });
  }
  keys.push({ id: "r0-bs", gx: 13, gy: 0, gw: 2, gh: 1 });

  // Row 1: Tab + QWERTY (1.5u + 12x 1u + 1.5u)
  keys.push({ id: "r1-tab", gx: 0, gy: 1, gw: 1.5, gh: 1 });
  for (let c = 0; c < 12; c++) {
    keys.push({ id: `r1-${c}`, gx: 1.5 + c, gy: 1, gw: 1, gh: 1 });
  }
  keys.push({ id: "r1-slash", gx: 13.5, gy: 1, gw: 1.5, gh: 1 });

  // Row 2: Caps + ASDF + accented Enter key
  keys.push({ id: "r2-caps", gx: 0, gy: 2, gw: 1.75, gh: 1 });
  for (let c = 0; c < 11; c++) {
    keys.push({ id: `r2-${c}`, gx: 1.75 + c, gy: 2, gw: 1, gh: 1 });
  }
  keys.push({ id: "r2-enter", gx: 12.75, gy: 2, gw: 2.25, gh: 1, accent: true });

  // Row 3: Shifts + ZXCV
  keys.push({ id: "r3-lshift", gx: 0, gy: 3, gw: 2.25, gh: 1 });
  for (let c = 0; c < 10; c++) {
    keys.push({ id: `r3-${c}`, gx: 2.25 + c, gy: 3, gw: 1, gh: 1 });
  }
  keys.push({ id: "r3-rshift", gx: 12.25, gy: 3, gw: 2.75, gh: 1 });

  // Row 4: Modifiers + Spacebar
  keys.push({ id: "r4-0", gx: 0, gy: 4, gw: 1.25, gh: 1 });
  keys.push({ id: "r4-1", gx: 1.25, gy: 4, gw: 1.25, gh: 1 });
  keys.push({ id: "r4-2", gx: 2.5, gy: 4, gw: 1.25, gh: 1 });
  keys.push({ id: "r4-space", gx: 3.75, gy: 4, gw: 6.25, gh: 1 });
  keys.push({ id: "r4-3", gx: 10, gy: 4, gw: 1.25, gh: 1 });
  keys.push({ id: "r4-4", gx: 11.25, gy: 4, gw: 1.25, gh: 1 });
  keys.push({ id: "r4-5", gx: 12.5, gy: 4, gw: 1.25, gh: 1 });
  keys.push({ id: "r4-6", gx: 13.75, gy: 4, gw: 1.25, gh: 1 });

  return keys;
}

export function SimplePreloader() {
  const [visible, setVisible] = useState(() => !hasShownInitialPreloader);
  const [progress, setProgress] = useState(0);
  const [enterPressed, setEnterPressed] = useState(false);

  const keys = useMemo(() => buildKeyboardLayout(), []);

  // Subtle Enter key press animation while loading
  useEffect(() => {
    if (!visible) return;
    const pressTimer = setInterval(() => {
      setEnterPressed((p) => !p);
    }, 360);
    return () => clearInterval(pressTimer);
  }, [visible]);

  // Smoothly ramp 0 -> 100 using direct DOM updates (zero React re-renders per frame)
  const barRef = React.useRef<HTMLDivElement>(null);
  const countRef = React.useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!visible) return;
    const start = performance.now();
    const duration = 900;
    let rafId = 0;
    let doneTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Smooth cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      const pct = Math.min(100, eased * 100);

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${eased})`;
      }
      if (countRef.current) {
        countRef.current.textContent = String(Math.round(pct));
      }

      if (t < 1 || document.readyState === "loading") {
        rafId = requestAnimationFrame(tick);
      } else {
        if (barRef.current) barRef.current.style.transform = "scaleX(1)";
        if (countRef.current) countRef.current.textContent = "100";
        doneTimer = window.setTimeout(() => {
          hasShownInitialPreloader = true;
          setVisible(false);
        }, 160);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, [visible]);

  // Base isometric keyboard chassis polygon
  const chassis = useMemo(() => {
    const pad = 0.5;
    const c00 = projectIso(-pad, -pad, -1);
    const c10 = projectIso(15 + pad, -pad, -1);
    const c11 = projectIso(15 + pad, 5 + pad, -1);
    const c01 = projectIso(-pad, 5 + pad, -1);

    const b10 = projectIso(15 + pad, -pad, -9);
    const b11 = projectIso(15 + pad, 5 + pad, -9);
    const b01 = projectIso(-pad, 5 + pad, -9);

    return {
      top: `${c00[0]},${c00[1]} ${c10[0]},${c10[1]} ${c11[0]},${c11[1]} ${c01[0]},${c01[1]}`,
      front: `${c01[0]},${c01[1]} ${c11[0]},${c11[1]} ${b11[0]},${b11[1]} ${b01[0]},${b01[1]}`,
      right: `${c10[0]},${c10[1]} ${c11[0]},${c11[1]} ${b11[0]},${b11[1]} ${b10[0]},${b10[1]}`,
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: "0%", opacity: 1 }}
          exit={{
            y: "-100%",
            opacity: 0.96,
            transition: {
              duration: 0.78,
              ease: [0.76, 0, 0.24, 1],
            },
          }}
          aria-label="Loading portfolio"
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[var(--bg-page)] px-6 select-none shadow-[0_24px_60px_rgba(0,0,0,0.06)]"
        >
          {/* Minimalist Isometric 60% Mechanical Keyboard */}
          <div className="w-[290px] sm:w-[350px] mb-12">
            <svg viewBox="0 0 360 195" className="w-full h-auto overflow-visible">
              {/* Outer Chassis Base */}
              <polygon
                points={chassis.front}
                className="fill-neutral-100/80 stroke-neutral-300"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <polygon
                points={chassis.right}
                className="fill-neutral-200/70 stroke-neutral-300"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <polygon
                points={chassis.top}
                className="fill-[var(--bg-page)] stroke-neutral-300"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />

              {/* Wireframe Keycaps */}
              {keys.map((k) => {
                const press = k.accent && enterPressed ? 1.8 : 0;
                const poly = buildKeyPolygon(k.gx, k.gy, k.gw, k.gh, press);
                const strokeClass = k.accent
                  ? "stroke-[#111111]"
                  : "stroke-neutral-300";
                return (
                  <g key={k.id}>
                    <polygon
                      points={poly.frontSide}
                      className={`fill-neutral-100/90 ${strokeClass}`}
                      strokeWidth={k.accent ? "1.3" : "0.85"}
                      strokeLinejoin="round"
                    />
                    <polygon
                      points={poly.rightSide}
                      className={`fill-neutral-200/70 ${strokeClass}`}
                      strokeWidth={k.accent ? "1.3" : "0.85"}
                      strokeLinejoin="round"
                    />
                    <polygon
                      points={poly.top}
                      className={`fill-[var(--bg-page)] ${strokeClass}`}
                      strokeWidth={k.accent ? "1.35" : "0.9"}
                      strokeLinejoin="round"
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Crisp GPU-scaled Progress Line + Monospace Counter */}
          <div className="w-[190px] sm:w-[215px]">
            <div className="w-full h-[1.5px] bg-black/10 overflow-hidden rounded-full">
              <div
                ref={barRef}
                className="h-full w-full bg-[#111111] will-change-transform origin-left"
                style={{ transform: "scaleX(0)" }}
              />
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[12px] font-mono text-[var(--text-muted)] tracking-tight">
              <span>Loading</span>
              <span ref={countRef} className="tabular-nums">0</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
