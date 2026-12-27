"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Briefcase,
  FlaskConical,
  User,
  Layers,
  ChevronDown,
  Volume2,
  VolumeX,
  ArrowRight,
  FolderGit2,
  Loader2,
} from "lucide-react";
import { projects, personalInfo, type Project } from "@/lib/data";
import { playSound, setSoundEnabled, subscribeSound } from "@/lib/sound";
import { triggerBooEscapeHatch } from "@/lib/boo-types";
import { SafeImage } from "@/components/simple/safe-image";

interface NavigationProps {
  onOpenCallModal: () => void;
}

const EXP_PREVIEWS = [
  {
    title: "Bug Hunter Mini-Game",
    url: "bughunt.isna.dev",
    badge: "Spot 3 hidden UI & math defects",
    desc: "Interactive QA inspection challenge: click broken checkout elements and log defects.",
  },
  {
    title: "Flexbox Alignment Lab",
    url: "flexlab.isna.dev",
    badge: "Live CSS justify & align challenge",
    desc: "Frontend layout mini-game to align target elements using Flexbox axes.",
  },
  {
    title: "Exploratory QA Timer",
    url: "stlc.isna.dev",
    badge: "00 : 45 : 00 · Session Box",
    desc: "Time-boxed exploratory testing session runner inspired by structured STLC sprints.",
  },
];

const SCROLL_TICKS = [
  { id: "home", label: "Home", widthClass: "w-4" },
  { id: "bento", label: "Craft & QA", widthClass: "w-6" },
  { id: "works", label: "Works", widthClass: "w-3" },
  { id: "experiments", label: "Playground", widthClass: "w-5" },
  { id: "about", label: "About", widthClass: "w-4" },
  { id: "stack", label: "Stack", widthClass: "w-3" },
];

const BOUNCY_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 22,
  mass: 0.7,
};

export function SimpleNavigation({ onOpenCallModal }: NavigationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [activeTick, setActiveTick] = useState(0);
  const [hoveredTick, setHoveredTick] = useState<number | null>(null);
  const [openDropdown, setOpenDropdown] = useState<
    "projects" | "experiments" | null
  >(null);
  const [hoveredProject, setHoveredProject] = useState<Project>(projects[12]);
  const [hoveredExpIdx, setHoveredExpIdx] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [navigatingTo, setNavigatingTo] = useState<{
    slug: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    return subscribeSound(setSoundOn);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const heroEl = document.getElementById("home");
      const heroThreshold = heroEl
        ? Math.max(heroEl.offsetHeight * 0.65, window.innerHeight * 0.55)
        : window.innerHeight * 0.65;
      setScrolled(window.scrollY > heroThreshold);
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
    triggerBooEscapeHatch(id);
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

  // Clear route loading feedback once navigation settles
  useEffect(() => {
    setNavigatingTo(null);
  }, [pathname]);

  // Safety timeout in case route transition is interrupted
  useEffect(() => {
    if (!navigatingTo) return;
    const t = setTimeout(() => setNavigatingTo(null), 8000);
    return () => clearTimeout(t);
  }, [navigatingTo]);

  // Prefetch featured project routes on idle & when opening dropdown
  useEffect(() => {
    if (openDropdown !== "projects") return;
    featuredDropdownProjects.forEach((p) => {
      router.prefetch(`/projects/${p.slug}`);
    });
  }, [openDropdown, router]);

  const handleProjectNavigate = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: Project,
  ) => {
    e.preventDefault();
    playSound("click");
    setNavigatingTo({ slug: item.slug, title: item.title });
    setTimeout(() => setOpenDropdown(null), 110);
    router.push(`/projects/${item.slug}`);
  };

  const activeSectionId = SCROLL_TICKS[activeTick]?.id || "home";
  const activeNavKey: "home" | "projects" | "experiments" | "about" | "stack" =
    openDropdown === "projects"
      ? "projects"
      : openDropdown === "experiments"
        ? "experiments"
        : activeSectionId === "works"
          ? "projects"
          : activeSectionId === "experiments"
            ? "experiments"
            : activeSectionId === "about"
              ? "about"
              : activeSectionId === "stack"
                ? "stack"
                : "home";

  const activePillBackdrop = (
    <motion.span
      layoutId="nav-active-pill"
      transition={BOUNCY_SPRING}
      className="pointer-events-none absolute inset-0 rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.06)] border border-black/[0.04]"
    />
  );

  return (
    <>
      {/* Top Route Loading Progress Bar & Pill Feedback */}
      <AnimatePresence>
        {navigatingTo && (
          <>
            <motion.div
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: 0.88, opacity: 1 }}
              exit={{ scaleX: 1, opacity: 0 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "left" }}
              className="fixed top-0 left-0 right-0 z-[100] h-[2.5px] bg-[#111111]"
            />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.94 }}
              transition={{ duration: 0.2 }}
              className="fixed top-[72px] sm:top-[78px] left-1/2 -translate-x-1/2 z-[90] liquid-glass px-3.5 py-1.5 rounded-full flex items-center gap-2 text-[12px] font-medium text-[var(--text-primary)] pointer-events-none max-w-[88vw]"
            >
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              <span className="truncate">Opening {navigatingTo.title}...</span>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 1. Compact Transparent & Bouncy Liquid Glass Top Navigation Pill */}
      <header
        id="top-nav-wrapper"
        onMouseLeave={() => setOpenDropdown(null)}
        className="fixed top-4 sm:top-5 left-0 right-0 z-50 flex flex-col items-center px-2.5 sm:px-4 pointer-events-none"
      >
        <div className="w-full flex items-center justify-center gap-2 sm:gap-0">
          <motion.nav
            id="top-nav-pill"
            layout
            transition={BOUNCY_SPRING}
            className="nav-pill liquid-glass pointer-events-auto flex items-center gap-0.5 sm:gap-1 rounded-full p-1.5 max-w-full"
          >
            {/* Home */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_SPRING}
              onMouseEnter={() => setOpenDropdown(null)}
              onClick={() => scrollToSection("home")}
              className="nav-item relative flex items-center px-2.5 sm:px-3 py-2 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/[0.04] transition-colors"
              aria-label="Home"
            >
              {activeNavKey === "home" && activePillBackdrop}
              <Home
                className={`relative z-10 w-[16px] h-[16px] shrink-0 transition-opacity ${
                  activeNavKey === "home" ? "opacity-100" : "opacity-70"
                }`}
              />
              <span className="nav-label relative z-10 hidden sm:inline">
                Home
              </span>
            </motion.button>

            {/* Projects */}
            <motion.button
              type="button"
              data-open={openDropdown === "projects"}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_SPRING}
              onMouseEnter={() => setOpenDropdown("projects")}
              onClick={() => {
                playSound("click");
                setOpenDropdown((d) => (d === "projects" ? null : "projects"));
              }}
              className="nav-item relative flex items-center px-2.5 sm:px-3 py-2 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/[0.04] transition-colors"
              aria-label="Projects"
              aria-expanded={openDropdown === "projects"}
            >
              {activeNavKey === "projects" && activePillBackdrop}
              <Briefcase
                className={`relative z-10 w-[16px] h-[16px] shrink-0 transition-opacity ${
                  activeNavKey === "projects" ? "opacity-100" : "opacity-70"
                }`}
              />
              <span className="nav-label relative z-10 hidden sm:inline-flex items-center gap-1">
                Projects
                <ChevronDown
                  className={`w-3 h-3 opacity-55 transition-transform duration-300 ${
                    openDropdown === "projects" ? "rotate-180" : ""
                  }`}
                />
              </span>
            </motion.button>

            {/* Playground */}
            <motion.button
              type="button"
              data-open={openDropdown === "experiments"}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_SPRING}
              onMouseEnter={() => setOpenDropdown("experiments")}
              onClick={() => {
                playSound("click");
                setOpenDropdown((d) =>
                  d === "experiments" ? null : "experiments",
                );
              }}
              className="nav-item relative flex items-center px-2.5 sm:px-3 py-2 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/[0.04] transition-colors"
              aria-label="Playground"
              aria-expanded={openDropdown === "experiments"}
            >
              {activeNavKey === "experiments" && activePillBackdrop}
              <FlaskConical
                className={`relative z-10 w-[16px] h-[16px] shrink-0 transition-opacity ${
                  activeNavKey === "experiments" ? "opacity-100" : "opacity-70"
                }`}
              />
              <span className="nav-label relative z-10 hidden sm:inline-flex items-center gap-1">
                Playground
                <ChevronDown
                  className={`w-3 h-3 opacity-55 transition-transform duration-300 ${
                    openDropdown === "experiments" ? "rotate-180" : ""
                  }`}
                />
              </span>
            </motion.button>

            {/* About */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_SPRING}
              onMouseEnter={() => setOpenDropdown(null)}
              onClick={() => scrollToSection("about")}
              className="nav-item relative flex items-center px-2.5 sm:px-3 py-2 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/[0.04] transition-colors"
              aria-label="About"
            >
              {activeNavKey === "about" && activePillBackdrop}
              <User
                className={`relative z-10 w-[16px] h-[16px] shrink-0 transition-opacity ${
                  activeNavKey === "about" ? "opacity-100" : "opacity-70"
                }`}
              />
              <span className="nav-label relative z-10 hidden sm:inline">
                About
              </span>
            </motion.button>

            {/* Stack */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_SPRING}
              onMouseEnter={() => setOpenDropdown(null)}
              onClick={() => scrollToSection("stack")}
              className="nav-item relative flex items-center px-2.5 sm:px-3 py-2 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/[0.04] transition-colors"
              aria-label="Stack"
            >
              {activeNavKey === "stack" && activePillBackdrop}
              <Layers
                className={`relative z-10 w-[16px] h-[16px] shrink-0 transition-opacity ${
                  activeNavKey === "stack" ? "opacity-100" : "opacity-70"
                }`}
              />
              <span className="nav-label relative z-10 hidden sm:inline">
                Stack
              </span>
            </motion.button>

            <div className="h-5 w-[1px] bg-black/10 mx-0.5 sm:mx-1" />

            {/* CTA Pill with poulo.site Dot-Matrix Hover Reveal */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_SPRING}
              onMouseEnter={() => setOpenDropdown(null)}
              onClick={() => {
                playSound("pop");
                setOpenDropdown(null);
                onOpenCallModal();
              }}
              className="group relative overflow-hidden flex items-center justify-center bg-[#111111] text-white hover:bg-transparent hover:text-[#111111] border border-transparent hover:border-black/15 text-[12.5px] sm:text-[13px] font-medium px-4 py-1.5 rounded-full transition-colors duration-300 shrink-0"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-20 dot-matrix-hover transition-opacity duration-300"
              />
              <span className="relative z-10">Get in Touch</span>
            </motion.button>
          </motion.nav>

        </div>

        {/* Mega Dropdown: PROJECTS (Direct Link + Compressed Image Preview on Hover, No Overlay) */}
        <AnimatePresence>
          {openDropdown === "projects" && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={BOUNCY_SPRING}
              className="liquid-glass pointer-events-auto mt-3 w-full max-w-[700px] rounded-3xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4"
            >
              <div className="hidden md:flex md:col-span-5 bg-[var(--bg-tile)]/80 rounded-2xl p-3.5 flex-col justify-between border border-[var(--border-card)]">
                <div>
                  <div className="relative rounded-xl overflow-hidden border border-[var(--border-card)] mb-3 h-[132px] bg-[var(--bg-card)]">
                    <SafeImage
                      src={hoveredProject.image}
                      alt={hoveredProject.title}
                      width={320}
                      height={180}
                      quality={60}
                      fallbackLabel={hoveredProject.title}
                      className="w-full h-full object-cover transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                    <div className="absolute bottom-2 left-2.5 right-2.5 text-white">
                      <span className="text-[9.5px] font-mono uppercase tracking-wider text-neutral-300">
                        {hoveredProject.category} &middot;{" "}
                        {hoveredProject.year || "2025"}
                      </span>
                      <p className="text-[12px] font-semibold leading-snug truncate">
                        {hoveredProject.title}
                      </p>
                    </div>
                  </div>
                  <p className="text-[11.5px] text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                    {hoveredProject.description}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[var(--border-card)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span className="font-mono truncate pr-2">
                    {hoveredProject.techStack.slice(0, 2).join(" · ")}
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToSection("works")}
                    className="font-medium text-[var(--text-primary)] hover:underline shrink-0"
                  >
                    Browse all &rarr;
                  </button>
                </div>
              </div>

              <div className="md:col-span-7 flex flex-col justify-between py-0.5">
                <div>
                  <div className="px-2.5 pb-2 text-[10px] font-semibold tracking-wider uppercase text-[var(--text-muted)]">
                    Projects
                  </div>
                  <ul className="space-y-1 max-h-[270px] overflow-y-auto">
                    {featuredDropdownProjects.map((item) => {
                      const isLoadingThis = navigatingTo?.slug === item.slug;
                      return (
                        <li key={item.slug}>
                          <Link
                            href={`/projects/${item.slug}`}
                            prefetch={true}
                            onMouseEnter={() => {
                              setHoveredProject(item);
                              router.prefetch(`/projects/${item.slug}`);
                            }}
                            onClick={(e) => handleProjectNavigate(e, item)}
                            className={`w-full text-left px-2.5 py-2 rounded-xl hover:bg-black/[0.05] transition-all hover:translate-x-0.5 flex items-center justify-between gap-2.5 ${
                              isLoadingThis
                                ? "bg-black/[0.06]"
                                : ""
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-8 h-8 rounded-lg bg-[var(--bg-tile)] border border-[var(--border-card)] flex items-center justify-center shrink-0">
                                {isLoadingThis ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <FolderGit2 className="w-3.5 h-3.5 opacity-70" />
                                )}
                              </span>
                              <div className="min-w-0">
                                <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                                  {item.title}
                                </div>
                                <div className="text-[11px] text-[var(--text-muted)] truncate">
                                  {isLoadingThis
                                    ? "Loading project..."
                                    : `${item.role || item.category.toUpperCase()} · ${
                                        item.year || "2025"
                                      }`}
                                </div>
                              </div>
                            </div>
                            {isLoadingThis ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin opacity-75 shrink-0" />
                            ) : (
                              <ArrowRight className="w-3.5 h-3.5 opacity-45 shrink-0" />
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div className="px-2.5 pt-2.5 mt-2 border-t border-[var(--border-card)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>{projects.length} projects</span>
                  <button
                    type="button"
                    onClick={() => scrollToSection("works")}
                    className="text-[var(--text-primary)] font-medium hover:underline"
                  >
                    Browse all projects &rarr;
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Mega Dropdown: PLAYGROUND */}
          {openDropdown === "experiments" && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={BOUNCY_SPRING}
              className="liquid-glass pointer-events-auto mt-3 w-full max-w-[620px] rounded-3xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4"
            >
              <div className="hidden md:flex md:col-span-5 bg-[var(--bg-tile)]/80 rounded-2xl p-4 flex-col justify-between border border-[var(--border-card)]">
                <div>
                  <div className="bg-[#18181B] text-white rounded-xl p-4 mb-3 flex items-center justify-center text-center min-h-[118px] relative overflow-hidden">
                    <span className="text-[11px] font-mono text-neutral-300 px-2">
                      {EXP_PREVIEWS[hoveredExpIdx].badge}
                    </span>
                  </div>
                  <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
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
                    Play now
                  </button>
                </div>
              </div>

              <div className="md:col-span-7 flex flex-col justify-between py-0.5">
                <div>
                  <div className="px-2.5 pb-2 text-[10px] font-semibold tracking-wider uppercase text-[var(--text-muted)]">
                    Interactive Playground
                  </div>
                  <ul className="space-y-1">
                    {EXP_PREVIEWS.map((exp, idx) => (
                      <li key={exp.title}>
                        <motion.button
                          type="button"
                          whileHover={{ x: 3 }}
                          transition={BOUNCY_SPRING}
                          onMouseEnter={() => setHoveredExpIdx(idx)}
                          onClick={() => scrollToSection("experiments")}
                          className="w-full text-left p-2.5 rounded-xl hover:bg-black/[0.05] transition-colors"
                        >
                          <div className="text-[13px] font-medium text-[var(--text-primary)]">
                            {exp.title}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] font-mono">
                            {exp.url}
                          </div>
                        </motion.button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="px-2.5 pt-2.5 mt-2 border-t border-[var(--border-card)] flex justify-between items-center text-[11px]">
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
                    Open playground &rarr;
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 2. Fixed Left Scroll Progress Ticks (Auto-hidden in Hero, magnetic active indicator) */}
      <motion.aside
        aria-label="Scroll progress"
        onMouseLeave={() => setHoveredTick(null)}
        initial={false}
        animate={{
          opacity: scrolled ? 1 : 0,
          x: scrolled ? 0 : -14,
        }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className={`hidden lg:flex fixed left-5 top-1/2 -translate-y-1/2 z-40 flex-col gap-3 ${
          scrolled ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {SCROLL_TICKS.map((tick, idx) => {
          const active = idx === activeTick;
          const showPill = hoveredTick === idx;
          const indexLabel = String(idx + 1).padStart(2, "0");
          return (
            <div key={tick.id} className="relative flex items-center h-4">
              <motion.button
                type="button"
                whileHover={{ x: 3 }}
                transition={BOUNCY_SPRING}
                onMouseEnter={() => setHoveredTick(idx)}
                onClick={() => scrollToSection(tick.id)}
                className="flex items-center gap-2 py-1 pr-3 text-left"
                aria-label={`Jump to ${tick.label}`}
              >
                <span className="relative flex items-center h-1">
                  {active ? (
                    <motion.span
                      layoutId="left-rail-active-bar"
                      transition={BOUNCY_SPRING}
                      className="block h-[2.5px] w-8 rounded-full bg-[var(--text-primary)]"
                    />
                  ) : (
                    <span
                      className={`block rounded-full transition-all duration-300 ${
                        hoveredTick === idx
                          ? "h-[2px] w-6 bg-[var(--text-secondary)]"
                          : `h-[1.5px] ${tick.widthClass} bg-neutral-400/55`
                      }`}
                    />
                  )}
                </span>
                {active && (
                  <motion.span
                    layoutId="left-rail-active-index"
                    transition={BOUNCY_SPRING}
                    className="text-[10px] font-mono font-semibold text-[var(--text-primary)]/75 tabular-nums"
                  >
                    {indexLabel}
                  </motion.span>
                )}
              </motion.button>

              <AnimatePresence>
                {showPill && (
                  <motion.span
                    initial={{ opacity: 0, x: -6, scale: 0.92 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -6, scale: 0.92 }}
                    transition={BOUNCY_SPRING}
                    className="liquid-glass px-3.5 py-1.5 rounded-full text-[12px] font-medium text-[var(--text-primary)] whitespace-nowrap pointer-events-none flex items-center gap-1.5"
                  >
                    <span className="text-[10px] font-mono text-[var(--text-muted)] tabular-nums">
                      {indexLabel}
                    </span>
                    <span>{tick.label}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </motion.aside>

      {/* 3. Bottom-Right Floating Controls */}
      <div
        className={`fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 items-center gap-2 ${
          scrolled ? "flex" : "hidden sm:flex"
        }`}
      >
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          transition={BOUNCY_SPRING}
          onClick={() => setSoundEnabled(!soundOn)}
          aria-pressed={soundOn}
          title={soundOn ? "Mute subtle UI sounds" : "Enable subtle UI sounds"}
          className={`liquid-glass h-10 px-3.5 rounded-full flex items-center gap-1.5 text-[12px] font-medium text-[var(--text-primary)] ${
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
        </motion.button>

      </div>
    </>
  );
}
