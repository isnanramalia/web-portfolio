"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

export function HandsMatrixCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseXRef = useRef(0);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      if (w === 0 || h === 0) return;

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const isDark =
        resolvedTheme === "dark" ||
        document.documentElement.classList.contains("dark");
      const step = 6;
      const shift = mouseXRef.current * 14;

      for (let y = 8; y < h - 4; y += step) {
        const ny = y / h;
        for (let x = 0; x < w; x += step) {
          const nx = x / w;
          let density = 0;

          const leftArmTop = 0.25 + Math.sin(nx * 4.5) * 0.14 + nx * 0.22;
          const leftArmBot = leftArmTop + 0.26 * (1 - nx * 0.85);
          if (
            nx < 0.488 + shift / w &&
            ny > leftArmTop &&
            ny < leftArmBot
          ) {
            const edgeDist = Math.min(ny - leftArmTop, leftArmBot - ny);
            density = Math.max(density, Math.min(1, edgeDist * 14));
          }

          const rightArmTop =
            0.52 - Math.cos((1 - nx) * 4.2) * 0.12 - (1 - nx) * 0.16;
          const rightArmBot = rightArmTop + 0.28 * (1 - (1 - nx) * 0.82);
          if (
            nx > 0.512 + shift / w &&
            ny > rightArmTop &&
            ny < rightArmBot
          ) {
            const edgeDist = Math.min(ny - rightArmTop, rightArmBot - ny);
            density = Math.max(density, Math.min(1, edgeDist * 14));
          }

          if (density > 0.08) {
            const radius = 0.7 + density * 1.45;
            ctx.fillStyle = isDark
              ? `rgba(228, 228, 231, ${0.18 + density * 0.42})`
              : `rgba(82, 82, 91, ${0.16 + density * 0.38})`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseXRef.current = e.clientX / window.innerWidth - 0.5;
      draw();
    };

    draw();
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("resize", draw);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", draw);
    };
  }, [resolvedTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="w-full h-[150px] sm:h-[210px] block"
    />
  );
}
