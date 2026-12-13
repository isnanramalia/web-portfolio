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

export function RainCanvas({ intensity = 1 }: { intensity?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const isDarkRef = useRef(false);
  const targetIntensityRef = useRef(intensity);
  const currentIntensityRef = useRef(intensity);

  useEffect(() => {
    isDarkRef.current = resolvedTheme === "dark";
  }, [resolvedTheme]);

  useEffect(() => {
    targetIntensityRef.current = intensity;
  }, [intensity]);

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
      const count = Math.max(42, Math.floor(canvas.width / 15));
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        len: 12 + Math.random() * 16,
        radius: 0.9 + Math.random() * 1.4,
        speed: 1.1 + Math.random() * 2.1,
        opacity: 0.2 + Math.random() * 0.36,
        isDot: idx % 4 === 0,
      }));
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Smoothly interpolate rain intensity between seasonal stages
      currentIntensityRef.current +=
        (targetIntensityRef.current - currentIntensityRef.current) * 0.035;
      const alphaScale = currentIntensityRef.current;

      if (alphaScale > 0.01) {
        const isDark =
          isDarkRef.current ||
          document.documentElement.classList.contains("dark");
        ctx.lineWidth = 1.15;
        ctx.lineCap = "round";

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const a = p.opacity * alphaScale;
          const color = isDark
            ? `rgba(186, 198, 214, ${a * 0.85})`
            : `rgba(100, 116, 139, ${a})`;

          if (p.isDot) {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
            p.y += p.speed * 0.6;
            p.x -= p.speed * 0.12;
          } else {
            ctx.strokeStyle = color;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - 3.0, p.y + p.len);
            ctx.stroke();
            p.y += p.speed * 1.65;
            p.x -= p.speed * 0.28;
          }

          if (p.y > canvas.height + 20) {
            p.y = -20;
            p.x = Math.random() * (canvas.width + 60);
          }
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
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}
