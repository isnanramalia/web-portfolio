"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

interface Particle {
  x: number;
  y: number;
  len: number;
  radius: number;
  speed: number;
  opacity: number;
  isDot: boolean;
}

export function RainCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const isDarkRef = useRef(false);

  useEffect(() => {
    isDarkRef.current = resolvedTheme === "dark";
  }, [resolvedTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles: Particle[] = [];
    let rafId = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const count = Math.max(36, Math.floor(canvas.width / 16));
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        len: 10 + Math.random() * 14,
        radius: 0.9 + Math.random() * 1.4,
        speed: 0.9 + Math.random() * 1.6,
        opacity: 0.16 + Math.random() * 0.32,
        // Mix delicate rain streaks with floating ambient particles (matching poulo.site video)
        isDot: idx % 3 === 0,
      }));
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isDark =
        isDarkRef.current ||
        document.documentElement.classList.contains("dark");
      ctx.lineWidth = 1.1;
      ctx.lineCap = "round";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const color = isDark
          ? `rgba(186, 198, 214, ${p.opacity * 0.72})`
          : `rgba(148, 163, 184, ${p.opacity})`;

        if (p.isDot) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          p.y += p.speed * 0.55;
          p.x -= p.speed * 0.1;
        } else {
          ctx.strokeStyle = color;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 2.6, p.y + p.len);
          ctx.stroke();
          p.y += p.speed * 1.25;
          p.x -= p.speed * 0.22;
        }

        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * (canvas.width + 60);
        }
      }
      rafId = requestAnimationFrame(animate);
    };

    resize();
    animate();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
    />
  );
}
