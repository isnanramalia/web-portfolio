"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { playSound } from "@/lib/sound";

interface ProjectSwipeNavProps {
  nextSlug: string;
}

/**
 * Mobile touch-swipe navigation for project detail pages:
 * - Swipe right -> Next project
 * - Swipe left  -> Previous page/project in browser history (router.back())
 */
export function ProjectSwipeNav({ nextSlug }: ProjectSwipeNavProps) {
  const router = useRouter();
  const startRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, select")) return;
      startRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!startRef.current || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - startRef.current.x;
      const dy = e.changedTouches[0].clientY - startRef.current.y;
      startRef.current = null;

      // Require a clear horizontal swipe so normal vertical scrolling isn't intercepted
      if (Math.abs(dx) < 75 || Math.abs(dx) < Math.abs(dy) * 1.4) return;

      playSound("click");
      if (dx > 0) {
        router.push(`/projects/${nextSlug}`);
      } else {
        router.back();
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [nextSlug, router]);

  return null;
}
