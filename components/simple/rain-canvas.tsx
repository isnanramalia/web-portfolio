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
  hitY: number;
}

interface Ripple {
  x: number;
  y: number;
  rx: number;
  maxRx: number;
  alpha: number;
}

interface SplashDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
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
    let ripples: Ripple[] = [];
    let splashes: SplashDrop[] = [];
    let rafId = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const count = Math.max(85, Math.floor(canvas.width / 11));
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        len: 8 + Math.random() * 10,
        radius: 0.45 + Math.random() * 0.45,
        speed: 3.1 + Math.random() * 3.0,
        opacity: 0.22 + Math.random() * 0.28,
        isDot: idx % 10 === 0,
        hitY: canvas.height - (4 + Math.random() * 14),
      }));
    };

    const spawnSplash = (x: number, y: number, alphaScale: number) => {
      ripples.push({
        x,
        y,
        rx: 1.4,
        maxRx: 5 + Math.random() * 5,
        alpha: 0.4 * alphaScale,
      });
      const dropCount = Math.random() > 0.4 ? 2 : 1;
      for (let k = 0; k < dropCount; k++) {
        splashes.push({
          x,
          y: y - 1,
          vx: (Math.random() - 0.5) * 1.6,
          vy: -(1.1 + Math.random() * 1.3),
          radius: 0.5 + Math.random() * 0.45,
          alpha: 0.48 * alphaScale,
        });
      }
      if (ripples.length > 60) ripples = ripples.slice(-60);
      if (splashes.length > 100) splashes = splashes.slice(-100);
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
        ctx.lineWidth = 0.85;
        ctx.lineCap = "round";

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const a = Math.min(0.58, p.opacity * alphaScale);
          const color = isDark
            ? `rgba(186, 230, 253, ${a})`
            : `rgba(71, 85, 105, ${a})`;

          if (p.isDot) {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
            p.y += p.speed * 0.72;
            p.x -= p.speed * 0.12;
          } else {
            ctx.strokeStyle = color;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - 2.4, p.y + p.len);
            ctx.stroke();
            p.y += p.speed * 1.85;
            p.x -= p.speed * 0.28;
          }

          if (p.y + (p.isDot ? 0 : p.len) >= p.hitY) {
            if (!p.isDot && Math.random() < 0.55) {
              spawnSplash(p.x - 1.5, p.hitY, alphaScale);
            }
            p.y = -18 - Math.random() * 16;
            p.x = Math.random() * (canvas.width + 60);
            p.hitY = canvas.height - (4 + Math.random() * 14);
          }
        }

        // Draw & update water impact ripples
        ctx.lineWidth = 0.85;
        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i];
          r.rx += 0.55;
          r.alpha *= 0.92;
          if (r.rx >= r.maxRx || r.alpha < 0.03) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = isDark
            ? `rgba(186, 230, 253, ${r.alpha})`
            : `rgba(56, 189, 248, ${r.alpha})`;
          ctx.beginPath();
          ctx.ellipse(r.x, r.y, r.rx, r.rx * 0.3, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Draw & update bouncing splash micro-droplets
        for (let i = splashes.length - 1; i >= 0; i--) {
          const s = splashes[i];
          s.x += s.vx;
          s.y += s.vy;
          s.vy += 0.16;
          s.alpha *= 0.92;
          if (s.alpha < 0.04 || s.y > canvas.height + 6) {
            splashes.splice(i, 1);
            continue;
          }
          ctx.fillStyle = isDark
            ? `rgba(224, 242, 254, ${s.alpha})`
            : `rgba(100, 116, 139, ${s.alpha * 0.85})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();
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
      className="absolute inset-0 z-[1] w-full h-full pointer-events-none"
    />
  );
}
