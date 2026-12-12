"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { type Project } from "@/lib/data";
import { SimpleNavigation } from "@/components/simple/navigation";
import { SimpleHeroSection } from "@/components/simple/hero-section";
import { SimpleBentoSection } from "@/components/simple/bento-section";
import { SimpleWorksSection } from "@/components/simple/works-section";
import { SimpleExperimentsSection } from "@/components/simple/experiments-section";
import { SimpleAskAiSection } from "@/components/simple/ask-ai-section";
import { SimpleAboutAndStackSection } from "@/components/simple/about-stack-section";
import { SimpleFooterSection } from "@/components/simple/footer-section";
import { ScrollCompanionAvatar } from "@/components/simple/avatar-3d";
import {
  GetInTouchModal,
  CaseStudyModal,
  AiAgentModal,
} from "@/components/simple/modals";

interface SimplePortfolioProps {
  initialSection?: string;
}

export function SimplePortfolio({ initialSection }: SimplePortfolioProps) {
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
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
    if (!initialSection) return;
    const map: Record<string, string> = {
      about: "about",
      skills: "stack",
      projects: "works",
      writing: "about",
      contact: "footer",
    };
    const targetId = map[initialSection] || initialSection;
    const t = setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
    }, 150);
    return () => clearTimeout(t);
  }, [initialSection]);

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      <SimpleNavigation
        onOpenCallModal={() => setCallModalOpen(true)}
        onSelectProject={(proj) => setSelectedProject(proj)}
      />

      <SimpleHeroSection />

      <main className="max-w-[1160px] mx-auto arch-frame">
        <SimpleBentoSection
          onToast={showToast}
          onSelectProject={(proj) => setSelectedProject(proj)}
        />
        <SimpleWorksSection
          onSelectProject={(proj) => setSelectedProject(proj)}
        />
        <SimpleExperimentsSection onToast={showToast} />
        <SimpleAskAiSection />
        <SimpleAboutAndStackSection />
        <SimpleFooterSection
          onToast={showToast}
          onOpenAiAgentModal={() => setAiModalOpen(true)}
        />
      </main>

      {/* Scroll-Reactive Draggable 3D Companion Avatar */}
      <ScrollCompanionAvatar />

      {/* Modals */}
      <GetInTouchModal
        open={callModalOpen}
        onClose={() => setCallModalOpen(false)}
        onToast={showToast}
      />
      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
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
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[12.5px] font-medium px-4 py-2.5 rounded-full shadow-lg pointer-events-none text-center max-w-[90vw]"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
