"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

interface MiniBloom {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  petals: number;
  rotation: number;
  rotSpeed: number;
  color: string;
  life: number;
  maxLife: number;
}

const LIGHT_BLOOM_COLORS = [
  "rgba(244, 114, 182, 0.78)", // rose
  "rgba(251, 146, 60, 0.75)",  // peach amber
  "rgba(56, 189, 248, 0.75)",  // sky
  "rgba(167, 139, 250, 0.75)", // lavender
  "rgba(52, 211, 153, 0.75)",  // mint
];

const DARK_BLOOM_COLORS = [
  "rgba(249, 168, 212, 0.75)",
  "rgba(253, 186, 116, 0.72)",
  "rgba(125, 211, 252, 0.75)",
  "rgba(196, 181, 253, 0.75)",
  "rgba(110, 231, 183, 0.72)",
];

export function CustomCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const isDarkRef = useRef(false);

  useEffect(() => {
    isDarkRef.current = resolvedTheme === "dark";
  }, [resolvedTheme]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let blooms: MiniBloom[] = [];
    const mouse = { x: -999, y: -999, smoothX: -999, smoothY: -999, active: false };
    let lastSpawnX = -999;
    let lastSpawnY = -999;
    let lastSpawnTime = 0;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnBloom = (x: number, y: number, spread = 24) => {
      const palette = isDarkRef.current ? DARK_BLOOM_COLORS : LIGHT_BLOOM_COLORS;
      const angle = Math.random() * Math.PI * 2;
      const dist = 8 + Math.random() * spread;
      blooms.push({
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.25 - Math.random() * 0.45,
        size: 3.2 + Math.random() * 3.6,
        petals: Math.random() > 0.4 ? 5 : 4,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 0,
        maxLife: 48 + Math.random() * 26,
      });
      if (blooms.length > 42) {
        blooms = blooms.slice(-42);
      }
    };

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!mouse.active) {
        mouse.smoothX = e.clientX;
        mouse.smoothY = e.clientY;
        mouse.active = true;
      }

      const now = performance.now();
      const moved = Math.hypot(e.clientX - lastSpawnX, e.clientY - lastSpawnY);
      if (moved > 26 && now - lastSpawnTime > 45) {
        spawnBloom(e.clientX, e.clientY, 22);
        lastSpawnX = e.clientX;
        lastSpawnY = e.clientY;
        lastSpawnTime = now;
      }
    };

    const onLeave = () => {
      mouse.active = false;
    };

    const render = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (mouse.active) {
        mouse.smoothX += (mouse.x - mouse.smoothX) * 0.16;
        mouse.smoothY += (mouse.y - mouse.smoothY) * 0.16;

      }

      // Draw & update tiny floating flowers around cursor
      for (let i = blooms.length - 1; i >= 0; i--) {
        const b = blooms[i];
        b.life += 1;
        if (b.life >= b.maxLife) {
          blooms.splice(i, 1);
          continue;
        }

        b.x += b.vx;
        b.y += b.vy;
        b.rotation += b.rotSpeed;

        const t = b.life / b.maxLife;
        const grow = t < 0.22 ? t / 0.22 : 1;
        const fade = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
        const r = b.size * grow;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rotation);
        ctx.globalAlpha = Math.max(0, fade * 0.88);
        ctx.fillStyle = b.color;

        for (let p = 0; p < b.petals; p++) {
          const a = (p / b.petals) * Math.PI * 2;
          ctx.save();
          ctx.rotate(a);
          ctx.beginPath();
          ctx.ellipse(r * 0.65, 0, r * 0.56, r * 0.34, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.fillStyle = isDarkRef.current
          ? "rgba(254, 240, 138, 0.9)"
          : "rgba(245, 158, 11, 0.9)";
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1, r * 0.3), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    resize();
    rafId = requestAnimationFrame(render);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] w-full h-full"
    />
  );
}
