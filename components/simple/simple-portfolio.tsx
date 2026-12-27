"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SimpleNavigation } from "@/components/simple/navigation";
import { SimplePreloader } from "@/components/simple/preloader";
import { SimpleHeroSection } from "@/components/simple/hero-section";
import { SimpleBentoSection } from "@/components/simple/bento-section";
import { SimpleWorksSection } from "@/components/simple/works-section";
import { SimpleExperimentsSection } from "@/components/simple/experiments-section";
import { SimpleAboutAndStackSection } from "@/components/simple/about-stack-section";
import { SimpleQuoteSection } from "@/components/simple/quote-section";
import { SimpleFooterSection } from "@/components/simple/footer-section";
import { BooCompanion } from "@/components/simple/boo-companion";
import { FloatingGlassScrollbar } from "@/components/simple/floating-glass-scrollbar";
import { GetInTouchModal, AiAgentModal } from "@/components/simple/modals";

interface SimplePortfolioProps {
  initialSection?: string;
  experienceMedia?: Record<string, string[]>;
  isnaPhotos?: string[];
}

export function SimplePortfolio({
  initialSection,
  experienceMedia = {},
  isnaPhotos = [],
}: SimplePortfolioProps) {
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    const hash =
      typeof window !== "undefined"
        ? window.location.hash.replace("#", "")
        : "";
    const rawTarget = initialSection || hash;
    if (!rawTarget) return;
    const map: Record<string, string> = {
      about: "about",
      skills: "stack",
      projects: "works",
      works: "works",
      writing: "about",
      contact: "footer",
    };
    const targetId = map[rawTarget] || rawTarget;
    const t = setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      // Remove stale hash after scrolling so URL doesn't stay stuck on /#works
      if (typeof window !== "undefined" && window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname);
      }
    }, 180);
    return () => clearTimeout(t);
  }, [initialSection]);

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      <SimplePreloader />
      <SimpleNavigation onOpenCallModal={() => setCallModalOpen(true)} />

      <SimpleHeroSection onOpenCallModal={() => setCallModalOpen(true)} />

      {/* Architectural Frame Ends After My Stack */}
      <main className="max-w-[1260px] mx-auto arch-frame">
        <SimpleBentoSection onToast={showToast} />
        <SimpleWorksSection />
        <SimpleExperimentsSection onToast={showToast} />
        <SimpleAboutAndStackSection
          experienceMedia={experienceMedia}
          isnaPhotos={isnaPhotos}
        />
      </main>

      {/* Full-Width Edge-to-Edge Quote & Interactive Flowers Footer (No Left/Right Borders) */}
      <SimpleQuoteSection />
      <SimpleFooterSection
        onToast={showToast}
        onOpenAiAgentModal={() => setAiModalOpen(true)}
      />

      {/* Floating Glass Pill Scrollbar (hidden in hero section) */}
      <FloatingGlassScrollbar />

      {/* Boo Companion (text-free, bottom-left) */}
      <BooCompanion
        modalOpen={callModalOpen || aiModalOpen}
        toastActive={Boolean(toastMsg)}
      />

      {/* Modals */}
      <GetInTouchModal
        open={callModalOpen}
        onClose={() => setCallModalOpen(false)}
        onToast={showToast}
      />
      <AiAgentModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        onToast={showToast}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#111111] text-white text-[12.5px] font-medium px-4 py-2.5 rounded-full shadow-lg pointer-events-none text-center max-w-[90vw]"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
