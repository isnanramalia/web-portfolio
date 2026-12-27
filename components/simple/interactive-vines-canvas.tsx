"use client";

import React, { useEffect, useRef, useState } from "react";
import { playSound } from "@/lib/sound";

interface Flower {
  x: number;
  y: number;
  r: number;
  petals: number;
  colorRgb: [number, number, number];
  phase: number;
  growth: number;
  freshTimer: number; // newly planted bloom highlights briefly
}

interface Leaf {
  x: number;
  y: number;
  angle: number;
  size: number;
  phase: number;
}

interface Vine {
  points: { x: number; y: number }[];
  thickness: number;
  phase: number;
}

const HOVER_PALETTE_RGB: [number, number, number][] = [
  [244, 114, 182], // rose pink
  [251, 113, 133], // coral
  [245, 158, 11],  // warm amber
  [56, 189, 248],  // sky blue
  [167, 139, 250], // soft violet
  [52, 211, 153],  // mint sage
];

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

export function InteractiveVinesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [plantedCount, setPlantedCount] = useState(0);

  const mouseRef = useRef({ x: -9999, y: -9999, active: false });
  const plantedRef = useRef<Flower[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let vines: Vine[] = [];
    let leaves: Leaf[] = [];
    let baseFlowers: Flower[] = [];
    let rafId = 0;

    const buildBotanicals = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      if (w === 0 || h === 0) return;

      vines = [];
      leaves = [];
      baseFlowers = [];

      const isMobile = w < 640;
      const strandCount = isMobile
        ? Math.max(3, Math.floor(w / 145))
        : Math.max(10, Math.floor(w / 115));

      for (let s = 0; s < strandCount; s++) {
        const startFromLeft = s % 2 === 0;
        const baseY = 30 + ((s * 37) % Math.max(60, h - 60));
        const segments = 18;
        const pts: { x: number; y: number }[] = [];

        const startX = startFromLeft ? -10 : w + 10;
        const span = w * (0.44 + ((s * 19) % 46) / 100);

        for (let i = 0; i <= segments; i++) {
          const t = i / segments;
          const x = startFromLeft ? startX + t * span : startX - t * span;
          const wave =
            Math.sin(t * Math.PI * 2.5 + s * 1.1) * (16 + (s % 3) * 8);
          const droop = Math.pow(t, 1.3) * 24 * (s % 2 === 0 ? 1 : -0.6);
          const y = Math.max(18, Math.min(h - 18, baseY + wave + droop));
          pts.push({ x, y });

          if (i > 1 && i < segments && i % 2 === 0) {
            leaves.push({
              x,
              y,
              angle:
                (i % 4 === 0 ? -0.7 : 0.7) +
                (startFromLeft ? 0.2 : Math.PI - 0.2),
              size: 7 + ((s + i) % 5) * 1.6,
              phase: s * 0.6 + i * 0.4,
            });
          }

          if (i > 2 && i % 3 === 0) {
            baseFlowers.push({
              x: x + (i % 2 === 0 ? 1 : -1) * 5,
              y: y + (s % 2 === 0 ? -6 : 6),
              r: 5.5 + ((s + i) % 4) * 2.1,
              petals: 5 + ((s + i) % 2),
              colorRgb:
                HOVER_PALETTE_RGB[(s + i) % HOVER_PALETTE_RGB.length],
              phase: s * 0.9 + i * 0.5,
              growth: 1,
              freshTimer: 0,
            });
          }
        }

        vines.push({
          points: pts,
          thickness: 1.2 + (s % 3) * 0.5,
          phase: s * 0.7,
        });
      }

      const garlandCount = isMobile
        ? Math.max(3, Math.floor(w / 150))
        : Math.max(8, Math.floor(w / 145));
      for (let g = 0; g < garlandCount; g++) {
        const cx = ((g + 0.5) / garlandCount) * w;
        const pts: { x: number; y: number }[] = [];
        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          const x = cx + Math.sin(t * 4 + g) * 18;
          const y = 8 + t * (55 + (g % 3) * 28);
          pts.push({ x, y });

          if (i % 3 === 1) {
            leaves.push({
              x,
              y,
              angle: i % 2 === 0 ? 0.8 : -0.8,
              size: 6 + (g % 3) * 1.5,
              phase: g + i,
            });
          }
          if (i >= 4 && i % 3 === 0) {
            baseFlowers.push({
              x,
              y,
              r: 5 + (g % 3) * 2,
              petals: 5,
              colorRgb:
                HOVER_PALETTE_RGB[(g + i) % HOVER_PALETTE_RGB.length],
              phase: g * 0.8 + i,
              growth: 1,
              freshTimer: 0,
            });
          }
        }
        vines.push({ points: pts, thickness: 1.25, phase: g * 0.5 });
      }
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      if (w === 0 || h === 0) return;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildBotanicals();
    };

    const hoverIntensity = (x: number, y: number, radius = 165): number => {
      if (!mouseRef.current.active) return 0;
      const d = Math.hypot(x - mouseRef.current.x, y - mouseRef.current.y);
      if (d >= radius) return 0;
      return Math.pow(1 - d / radius, 1.35);
    };

    const swayOffset = (x: number, y: number, time: number, phase: number) => {
      let dx = Math.sin(time * 0.00068 + phase + x * 0.008) * 2.4;
      let dy = Math.cos(time * 0.00058 + phase + y * 0.008) * 1.4;

      if (mouseRef.current.active) {
        const distX = x - mouseRef.current.x;
        const distY = y - mouseRef.current.y;
        const dist = Math.hypot(distX, distY);
        if (dist < 145 && dist > 1) {
          const force = (1 - dist / 145) * 12;
          dx += (distX / dist) * force;
          dy += (distY / dist) * force;
        }
      }
      return { dx, dy };
    };

    const drawFlower = (f: Flower, time: number) => {
      if (f.growth < 1) {
        f.growth = Math.min(1, f.growth + 0.07);
      }
      if (f.freshTimer > 0) {
        f.freshTimer = Math.max(0, f.freshTimer - 0.012);
      }

      const { dx, dy } = swayOffset(f.x, f.y, time, f.phase);
      const fx = f.x + dx;
      const fy = f.y + dy;
      const mix = Math.min(1, Math.max(hoverIntensity(fx, fy), f.freshTimer));
      // Softly pop scale when hovered so the highlighted flower stands out
      const radius = f.r * f.growth * (1 + mix * 0.2);
      const rot = time * 0.00014 * (f.petals % 2 === 0 ? 1 : -1) + f.phase;

      // Soft pastel-muted default so it blends gently with the B&W palette; full vivid color on hover
      const softBase: [number, number, number] = [214, 214, 218];
      const baseMix = 0.42 + mix * 0.58;
      const pr = lerp(softBase[0], f.colorRgb[0], baseMix);
      const pg = lerp(softBase[1], f.colorRgb[1], baseMix);
      const pb = lerp(softBase[2], f.colorRgb[2], baseMix);

      const softCenter: [number, number, number] = [196, 178, 146];
      const colorCenter: [number, number, number] = [245, 158, 11];
      const cr = lerp(softCenter[0], colorCenter[0], mix);
      const cg = lerp(softCenter[1], colorCenter[1], mix);
      const cb = lerp(softCenter[2], colorCenter[2], mix);

      ctx.save();
      ctx.translate(fx, fy);

      // Subtle luminous highlight halo on hover
      if (mix > 0.06) {
        const halo = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 1.9);
        halo.addColorStop(0, `rgba(${f.colorRgb[0]}, ${f.colorRgb[1]}, ${f.colorRgb[2]}, ${mix * 0.28})`);
        halo.addColorStop(1, `rgba(${f.colorRgb[0]}, ${f.colorRgb[1]}, ${f.colorRgb[2]}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 1.9, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.rotate(rot);

      ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, ${0.56 + mix * 0.42})`;
      for (let p = 0; p < f.petals; p++) {
        const a = (p / f.petals) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(
          radius * 0.65,
          0,
          radius * 0.56,
          radius * 0.34,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${0.68 + mix * 0.32})`;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.8, radius * 0.32), 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const render = (time: number) => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      if (w === 0 || h === 0) {
        rafId = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, w, h);
      // 1. Soft muted sage stems (gentle on the B&W editorial palette)
      ctx.strokeStyle = "rgba(104, 132, 114, 0.24)";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (const vine of vines) {
        ctx.lineWidth = vine.thickness;
        ctx.beginPath();
        vine.points.forEach((pt, idx) => {
          const { dx, dy } = swayOffset(pt.x, pt.y, time, vine.phase);
          if (idx === 0) ctx.moveTo(pt.x + dx, pt.y + dy);
          else ctx.lineTo(pt.x + dx, pt.y + dy);
        });
        ctx.stroke();
      }

      // 2. Soft sage-muted leaves that warm into richer green on hover
      const softLeaf: [number, number, number] = [132, 156, 140];
      const richLeaf: [number, number, number] = [42, 139, 94];

      for (const leaf of leaves) {
        const { dx, dy } = swayOffset(leaf.x, leaf.y, time, leaf.phase);
        const lx = leaf.x + dx;
        const ly = leaf.y + dy;
        const mix = hoverIntensity(lx, ly);

        const lr = lerp(softLeaf[0], richLeaf[0], mix);
        const lg = lerp(softLeaf[1], richLeaf[1], mix);
        const lb = lerp(softLeaf[2], richLeaf[2], mix);

        ctx.fillStyle = `rgba(${lr}, ${lg}, ${lb}, ${0.32 + mix * 0.44})`;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(leaf.angle + Math.sin(time * 0.0009 + leaf.phase) * 0.08);
        ctx.beginPath();
        ctx.ellipse(
          leaf.size * 0.5,
          0,
          leaf.size * 0.65,
          leaf.size * 0.28,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.restore();
      }

      // 3. Base & User-Planted Flowers
      for (const f of baseFlowers) {
        drawFlower(f, time);
      }
      for (const pf of plantedRef.current) {
        drawFlower(pf, time);
      }

      rafId = requestAnimationFrame(render);
    };

    resize();
    rafId = requestAnimationFrame(render);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handlePlantFlower = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const colorRgb =
      HOVER_PALETTE_RGB[Math.floor(Math.random() * HOVER_PALETTE_RGB.length)];

    plantedRef.current.push({
      x,
      y,
      r: 8 + Math.random() * 5,
      petals: 5 + Math.floor(Math.random() * 2),
      colorRgb,
      phase: Math.random() * Math.PI * 2,
      growth: 0.15,
      freshTimer: 1,
    });
    setPlantedCount((c) => c + 1);
    playSound("pop");
  };

  return (
    <div className="relative w-full overflow-hidden" data-boo-hide-zone="vines">
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          mouseRef.current.active = false;
        }}
        onClick={handlePlantFlower}
        title="Move to sway · Click to plant a flower"
        className="w-full h-[180px] sm:h-[260px] block cursor-crosshair touch-manipulation"
      />
      <div className="pointer-events-none pt-1.5 pb-2 px-5 sm:px-8 text-center sm:text-right text-[11px] font-mono text-[var(--text-muted)]">
        <span className="sm:hidden">Tap anywhere to bloom</span>
        <span className="hidden sm:inline">Move to sway &middot; Click to bloom</span>
        {" "}({plantedCount} planted)
      </div>
    </div>
  );
}
