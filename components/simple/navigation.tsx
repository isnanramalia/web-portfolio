"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Briefcase,
  FlaskConical,
  User,
  Layers,
  ChevronDown,
  Sun,
  Moon,
  MessageCircle,
  Volume2,
  VolumeX,
  ArrowRight,
} from "lucide-react";
import { projects, personalInfo, type Project } from "@/lib/data";
import { playSound, setSoundEnabled, subscribeSound } from "@/lib/sound";

interface NavigationProps {
  onOpenCallModal: () => void;
  onSelectProject: (project: Project) => void;
}

const EXP_PREVIEWS = [
  {
    title: "3D Interactive Turntable",
    url: "turntable.isna.dev",
    badge: "A turntable you can tilt & spin.",
    desc: "Pointer-reactive 3D perspective visualizer built with smooth spring physics.",
  },
  {
    title: "Glow-Border AI Prompt",
    url: "prompt.isna.dev",
    badge: "Animated conic glowy input",
    desc: "Hardware-accelerated conic border animation paired with grounded RAG responses.",
  },
  {
    title: "QA Exploratory Timer",
    url: "stlc.isna.dev",
    badge: "00 : 45 : 00 · Session Box",
    desc: "Time-boxed exploratory testing session runner inspired by structured STLC sprints.",
  },
];

const SCROLL_TICKS = [
  { id: "home", label: "Home" },
  { id: "bento", label: "Craft & QA" },
  { id: "works", label: "Works" },
  { id: "experiments", label: "Experiments" },
  { id: "ask-ai", label: "Ask Isna" },
  { id: "about", label: "About & Journey" },
  { id: "stack", label: "My Stack" },
];

export function SimpleNavigation({
  onOpenCallModal,
  onSelectProject,
}: NavigationProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeTick, setActiveTick] = useState(0);
  const [openDropdown, setOpenDropdown] = useState<
    "work" | "experiments" | null
  >(null);
  const [hoveredWork, setHoveredWork] = useState<Project>(projects[12]); // GRAHCIS highlight
  const [hoveredExpIdx, setHoveredExpIdx] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    setMounted(true);
    return subscribeSound(setSoundOn);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 55);
      let current = 0;
      SCROLL_TICKS.forEach((t, idx) => {
        const el = document.getElementById(t.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) {
          current = idx;
        }
      });
      setActiveTick(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("#top-nav-wrapper")) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const scrollToSection = (id: string) => {
    playSound("click");
    setOpenDropdown(null);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const featuredDropdownProjects = [
    projects[12], // GRAHCIS
    projects[10], // Saucedemo
    projects[8], // SICAPA
    projects[9], // Triva
    projects[1], // Leolit Games
    projects[0], // STI Alumni
  ];

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <>
      {/* 1. Floating Liquid Glass Top Navigation Pill */}
      <header
        id="top-nav-wrapper"
        className="fixed top-4 sm:top-5 left-0 right-0 z-50 flex flex-col items-center px-2.5 sm:px-4 pointer-events-none"
      >
        <div className="w-full flex items-center justify-center gap-1.5 sm:gap-0">
          <nav
            id="top-nav-pill"
            className={`nav-pill liquid-glass pointer-events-auto flex items-center gap-0.5 sm:gap-1 rounded-full p-1 sm:p-1.5 transition-all duration-300 max-w-full ${
              scrolled ? "nav-expanded" : ""
            }`}
          >
            <button
              type="button"
              onClick={() => scrollToSection("home")}
              className="nav-item flex items-center px-2 sm:px-3 py-2 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Home"
            >
              <Home className="w-4 h-4 shrink-0 opacity-75" />
              <span className="nav-label hidden sm:inline">Home</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSound("click");
                setOpenDropdown((d) => (d === "work" ? null : "work"));
              }}
              className="nav-item flex items-center px-2 sm:px-3 py-2 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Work"
              aria-expanded={openDropdown === "work"}
            >
              <Briefcase className="w-4 h-4 shrink-0 opacity-75" />
              <span className="nav-label hidden sm:inline-flex items-center gap-1">
                Work
                <ChevronDown className="w-3 h-3 opacity-50" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSound("click");
                setOpenDropdown((d) =>
                  d === "experiments" ? null : "experiments",
                );
              }}
              className="nav-item flex items-center px-2 sm:px-3 py-2 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Experiments"
              aria-expanded={openDropdown === "experiments"}
            >
              <FlaskConical className="w-4 h-4 shrink-0 opacity-75" />
              <span className="nav-label hidden sm:inline-flex items-center gap-1">
                Experiments
                <ChevronDown className="w-3 h-3 opacity-50" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("about")}
              className="nav-item flex items-center px-2 sm:px-3 py-2 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="About"
            >
              <User className="w-4 h-4 shrink-0 opacity-75" />
              <span className="nav-label hidden sm:inline">About</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("stack")}
              className="nav-item flex items-center px-2 sm:px-3 py-2 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Stack"
            >
              <Layers className="w-4 h-4 shrink-0 opacity-75" />
              <span className="nav-label hidden sm:inline">Stack</span>
            </button>

            <div className="h-5 w-[1px] bg-black/10 dark:bg-white/15 mx-0.5 sm:mx-1" />

            <button
              type="button"
              onClick={() => {
                playSound("pop");
                setOpenDropdown(null);
                onOpenCallModal();
              }}
              className="flex items-center gap-1.5 sm:gap-2 bg-[#111111] dark:bg-white hover:opacity-90 text-white dark:text-[#111111] text-[12px] sm:text-[13px] font-medium pl-1.5 pr-3 sm:pr-4 py-1.5 rounded-full transition-all active:scale-95 shrink-0"
            >
              <span className="w-6 h-6 rounded-full bg-white dark:bg-[#111111] text-[#111111] dark:text-white flex items-center justify-center font-display font-bold text-[12px] tracking-tighter">
                {personalInfo.monogram}
              </span>
              <span>Get in Touch</span>
            </button>
          </nav>

          {/* Mobile inline theme toggle (prevents overlap at 390px) */}
          <button
            type="button"
            onClick={() => {
              playSound("toggle");
              setTheme(isDark ? "light" : "dark");
            }}
            title="Switch Light / Dark theme"
            aria-label="Toggle color theme mobile"
            className="sm:hidden liquid-glass pointer-events-auto w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-primary)] shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        {/* Mega Dropdown: WORK */}
        <AnimatePresence>
          {openDropdown === "work" && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.985 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="liquid-glass pointer-events-auto mt-2.5 w-full max-w-[660px] rounded-3xl p-4 grid grid-cols-1 md:grid-cols-12 gap-4"
            >
              <div className="hidden md:flex md:col-span-5 bg-[var(--bg-tile)] rounded-2xl p-4 flex-col justify-between border border-[var(--border-card)]">
                <div>
                  <div className="bg-[var(--bg-card)] rounded-xl p-4 border border-[var(--border-card)] mb-3 flex flex-col items-center justify-center text-center min-h-[118px]">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                      {hoveredWork.category} &middot; {hoveredWork.year || "2025"}
                    </span>
                    <p className="text-[12.5px] font-semibold text-[var(--text-primary)] leading-snug line-clamp-2">
                      {hoveredWork.title}
                    </p>
                  </div>
                  <p className="text-[11.5px] text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                    {hoveredWork.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[var(--border-card)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span className="font-mono">
                    {hoveredWork.techStack.slice(0, 2).join(" · ")}
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToSection("works")}
                    className="font-medium text-[var(--text-primary)] hover:underline"
                  >
                    Browse all &rarr;
                  </button>
                </div>
              </div>

              <div className="md:col-span-7 flex flex-col justify-between py-1">
                <div>
                  <div className="px-2.5 pb-2 text-[10px] font-semibold tracking-wider uppercase text-[var(--text-muted)]">
                    Featured Case Studies
                  </div>
                  <ul className="space-y-0.5 max-h-[260px] overflow-y-auto">
                    {featuredDropdownProjects.map((item) => (
                      <li key={item.slug}>
                        <button
                          type="button"
                          onMouseEnter={() => setHoveredWork(item)}
                          onClick={() => {
                            playSound("click");
                            setOpenDropdown(null);
                            onSelectProject(item);
                          }}
                          className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                              {item.title}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] truncate">
                              {item.role || item.category.toUpperCase()} &middot;{" "}
                              {item.year || "2025"}
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 opacity-45 shrink-0" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="px-2.5 pt-2 mt-2 border-t border-[var(--border-card)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>{projects.length} projects &amp; QA reports</span>
                  <button
                    type="button"
                    onClick={() => scrollToSection("works")}
                    className="text-[var(--text-primary)] font-medium hover:underline"
                  >
                    View all &rarr;
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Mega Dropdown: EXPERIMENTS */}
          {openDropdown === "experiments" && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.985 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="liquid-glass pointer-events-auto mt-2.5 w-full max-w-[600px] rounded-3xl p-4 grid grid-cols-1 md:grid-cols-12 gap-4"
            >
              <div className="hidden md:flex md:col-span-5 bg-[var(--bg-tile)] rounded-2xl p-4 flex-col justify-between border border-[var(--border-card)]">
                <div>
                  <div className="bg-[#18181B] text-white rounded-xl p-4 mb-3 flex items-center justify-center text-center min-h-[115px] relative overflow-hidden">
                    <div className="w-16 h-16 rounded-full border border-white/15 flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20" />
                    </div>
                    <span className="absolute bottom-2.5 text-[10px] text-neutral-400 px-2">
                      {EXP_PREVIEWS[hoveredExpIdx].badge}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[var(--text-secondary)] leading-relaxed">
                    {EXP_PREVIEWS[hoveredExpIdx].desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[var(--border-card)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span className="font-mono text-[10.5px]">
                    {EXP_PREVIEWS[hoveredExpIdx].url}
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToSection("experiments")}
                    className="font-medium text-[var(--text-primary)] hover:underline"
                  >
                    Live demo
                  </button>
                </div>
              </div>

              <div className="md:col-span-7 flex flex-col justify-between py-1">
                <div>
                  <div className="px-2.5 pb-2 text-[10px] font-semibold tracking-wider uppercase text-[var(--text-muted)]">
                    Interactive Playground
                  </div>
                  <ul className="space-y-1">
                    {EXP_PREVIEWS.map((exp, idx) => (
                      <li key={exp.title}>
                        <button
                          type="button"
                          onMouseEnter={() => setHoveredExpIdx(idx)}
                          onClick={() => scrollToSection("experiments")}
                          className="w-full text-left p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                        >
                          <div className="text-[13px] font-medium text-[var(--text-primary)]">
                            {exp.title}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] font-mono">
                            {exp.url}
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="px-2.5 pt-2 mt-2 border-t border-[var(--border-card)] flex justify-between items-center text-[11px]">
                  <Link
                    href="/404-costume"
                    onClick={() => setOpenDropdown(null)}
                    className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    Secret 404 Lab &rarr;
                  </Link>
                  <button
                    type="button"
                    onClick={() => scrollToSection("experiments")}
                    className="font-medium text-[var(--text-primary)] hover:underline"
                  >
                    See them all &rarr;
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 2. Fixed Left Scroll Progress Ticks (Desktop) */}
      <aside
        aria-label="Scroll progress"
        className="hidden lg:flex fixed left-5 top-1/2 -translate-y-1/2 z-40 flex-col gap-3 group"
      >
        {SCROLL_TICKS.map((tick, idx) => {
          const active = idx === activeTick;
          return (
            <button
              key={tick.id}
              type="button"
              onClick={() => scrollToSection(tick.id)}
              className="flex items-center gap-2.5 text-left"
              aria-label={`Jump to ${tick.label}`}
            >
              <span
                className={`rounded-full transition-all duration-300 ${
                  active
                    ? "h-[2px] w-7 bg-[var(--text-primary)]"
                    : "h-[1.5px] w-3 bg-neutral-400/50 group-hover:w-4"
                }`}
              />
              <span className="opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all text-[11px] font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] px-2 py-0.5 rounded-md border border-[var(--border-card)] shadow-2xs pointer-events-none">
                {tick.label}
              </span>
            </button>
          );
        })}
      </aside>

      {/* 3. Top-Right Circular Theme Toggle (Desktop/Tablet) */}
      <button
        type="button"
        onClick={() => {
          playSound("toggle");
          setTheme(isDark ? "light" : "dark");
        }}
        title="Switch Light / Dark theme"
        aria-label="Toggle color theme"
        className="hidden sm:flex liquid-glass fixed top-5 right-5 z-40 w-9 h-9 rounded-full items-center justify-center text-[var(--text-primary)] hover:scale-105 transition-transform"
      >
        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      {/* 4. Bottom-Right Floating Controls: Sound Toggle (sebg.ch) + Quick Ask AI */}
      <div
        className={`fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 items-center gap-2 ${
          scrolled ? "flex" : "hidden sm:flex"
        }`}
      >
        <button
          type="button"
          onClick={() => setSoundEnabled(!soundOn)}
          aria-pressed={soundOn}
          title={soundOn ? "Mute subtle UI sounds" : "Enable subtle UI sounds"}
          className={`liquid-glass h-10 px-3 rounded-full flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--text-primary)] hover:scale-105 transition-transform ${
            soundOn ? "ring-1 ring-[var(--text-primary)]/30" : ""
          }`}
        >
          {soundOn ? (
            <Volume2 className="w-3.5 h-3.5" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 opacity-70" />
          )}
          <span className="hidden sm:inline">
            {soundOn ? "Sound ON" : "Sound"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => scrollToSection("ask-ai")}
          title="Ask Isna's AI"
          aria-label="Jump to Ask Isna AI"
          className="liquid-glass w-10 h-10 rounded-full flex items-center justify-center text-[var(--text-primary)] hover:scale-105 transition-transform"
        >
          <MessageCircle className="w-4 h-4" />
        </button>
      </div>
    </>
  );
}
