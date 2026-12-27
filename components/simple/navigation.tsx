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
  Mail,
} from "lucide-react";
import { projects, personalInfo, type Project } from "@/lib/data";
import { playSound, setSoundEnabled, subscribeSound } from "@/lib/sound";
import { triggerBooEscapeHatch } from "@/lib/boo-types";
import { SafeImage } from "@/components/simple/safe-image";
import { DotChevronButton } from "@/components/simple/dot-chevron-button";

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
  const [navExpanded, setNavExpanded] = useState(false);
  const [navigatingTo, setNavigatingTo] = useState<{
    slug: string;
    title: string;
  } | null>(null);
  const closeDropdownTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const openDropdownNow = (name: "projects" | "experiments") => {
    if (closeDropdownTimerRef.current) {
      clearTimeout(closeDropdownTimerRef.current);
      closeDropdownTimerRef.current = null;
    }
    setOpenDropdown(name);
  };

  const scheduleCloseDropdown = () => {
    if (closeDropdownTimerRef.current) {
      clearTimeout(closeDropdownTimerRef.current);
    }
    closeDropdownTimerRef.current = setTimeout(() => {
      setOpenDropdown(null);
      closeDropdownTimerRef.current = null;
    }, 180);
  };

  const cancelCloseDropdown = () => {
    if (closeDropdownTimerRef.current) {
      clearTimeout(closeDropdownTimerRef.current);
      closeDropdownTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (closeDropdownTimerRef.current) {
        clearTimeout(closeDropdownTimerRef.current);
      }
    };
  }, []);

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
    if (typeof window !== "undefined") {
      // Clear stale /#works hash so the URL always reflects the current section cleanly
      const nextUrl = id === "home" ? window.location.pathname : `${window.location.pathname}#${id}`;
      window.history.replaceState(null, "", nextUrl);
    }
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

  const navExpandedNow = navExpanded || openDropdown !== null;

  const renderExpandableLabel = (
    text: string,
    hasChevron = false,
    isOpen = false,
  ) => (
    <span
      className="relative z-10 hidden sm:grid transition-[grid-template-columns,opacity] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      style={{
        gridTemplateColumns: navExpandedNow ? "1fr" : "0fr",
        opacity: navExpandedNow ? 1 : 0,
      }}
    >
      <span className="overflow-hidden whitespace-nowrap shrink-0 flex items-center">
        <span
          className={`inline-flex items-center gap-1 pl-2 pr-1 whitespace-nowrap shrink-0 transition-transform duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            navExpandedNow ? "translate-x-0" : "-translate-x-1.5"
          }`}
        >
          <span>{text}</span>
          {hasChevron && (
            <ChevronDown
              className={`w-3 h-3 opacity-55 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          )}
        </span>
      </span>
    </span>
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
        onMouseLeave={scheduleCloseDropdown}
        onMouseEnter={cancelCloseDropdown}
        className="fixed top-4 sm:top-5 left-0 right-0 z-50 flex flex-col items-center px-2 sm:px-4 pointer-events-none"
      >
        <div
          className="inline-flex items-center gap-2 pointer-events-none"
          style={{ ["--nav-h" as string]: "56px" }}
        >
          <motion.nav
            id="top-nav-pill"
            onPointerEnter={() => setNavExpanded(true)}
            onPointerLeave={() => setNavExpanded(false)}
            onFocus={() => setNavExpanded(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setNavExpanded(false);
              }
            }}
            className="liquid-glass pointer-events-auto h-[var(--nav-h)] shrink-0 flex items-center gap-1 rounded-full p-1"
          >
            {/* Home */}
            <button
              type="button"
              onMouseEnter={() => setOpenDropdown(null)}
              onClick={() => scrollToSection("home")}
              className="relative h-[calc(var(--nav-h)-8px)] min-w-[calc(var(--nav-h)-8px)] flex items-center justify-center px-3 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/[0.04] transition-colors shrink-0"
              aria-label="Home"
            >
              {activeNavKey === "home" && activePillBackdrop}
              <Home
                className={`relative z-10 w-[17px] h-[17px] shrink-0 transition-opacity ${
                  activeNavKey === "home" ? "opacity-100" : "opacity-70"
                }`}
              />
              {renderExpandableLabel("Home")}
            </button>

            {/* Work */}
            <button
              type="button"
              data-open={openDropdown === "projects"}
              onMouseEnter={() => openDropdownNow("projects")}
              onClick={() => {
                playSound("click");
                setOpenDropdown((d) => (d === "projects" ? null : "projects"));
              }}
              className="relative h-[calc(var(--nav-h)-8px)] min-w-[calc(var(--nav-h)-8px)] flex items-center justify-center px-3 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/[0.04] transition-colors shrink-0"
              aria-label="Work"
              aria-expanded={openDropdown === "projects"}
            >
              {activeNavKey === "projects" && activePillBackdrop}
              <Briefcase
                className={`relative z-10 w-[17px] h-[17px] shrink-0 transition-opacity ${
                  activeNavKey === "projects" ? "opacity-100" : "opacity-70"
                }`}
              />
              {renderExpandableLabel("Work", true, openDropdown === "projects")}
            </button>

            {/* Experiments */}
            <button
              type="button"
              data-open={openDropdown === "experiments"}
              onMouseEnter={() => openDropdownNow("experiments")}
              onClick={() => {
                playSound("click");
                setOpenDropdown((d) =>
                  d === "experiments" ? null : "experiments",
                );
              }}
              className="relative h-[calc(var(--nav-h)-8px)] min-w-[calc(var(--nav-h)-8px)] flex items-center justify-center px-3 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/[0.04] transition-colors shrink-0"
              aria-label="Experiments"
              aria-expanded={openDropdown === "experiments"}
            >
              {activeNavKey === "experiments" && activePillBackdrop}
              <FlaskConical
                className={`relative z-10 w-[17px] h-[17px] shrink-0 transition-opacity ${
                  activeNavKey === "experiments" ? "opacity-100" : "opacity-70"
                }`}
              />
              {renderExpandableLabel(
                "Experiments",
                true,
                openDropdown === "experiments",
              )}
            </button>

            {/* About */}
            <button
              type="button"
              onMouseEnter={() => setOpenDropdown(null)}
              onClick={() => scrollToSection("about")}
              className="relative h-[calc(var(--nav-h)-8px)] min-w-[calc(var(--nav-h)-8px)] flex items-center justify-center px-3 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/[0.04] transition-colors shrink-0"
              aria-label="About"
            >
              {activeNavKey === "about" && activePillBackdrop}
              <User
                className={`relative z-10 w-[17px] h-[17px] shrink-0 transition-opacity ${
                  activeNavKey === "about" ? "opacity-100" : "opacity-70"
                }`}
              />
              {renderExpandableLabel("About")}
            </button>

            {/* Stack */}
            <button
              type="button"
              onMouseEnter={() => setOpenDropdown(null)}
              onClick={() => scrollToSection("stack")}
              className="relative h-[calc(var(--nav-h)-8px)] min-w-[calc(var(--nav-h)-8px)] flex items-center justify-center px-3 rounded-full text-[13px] font-medium text-[var(--text-primary)] hover:bg-black/[0.04] transition-colors shrink-0"
              aria-label="Stack"
            >
              {activeNavKey === "stack" && activePillBackdrop}
              <Layers
                className={`relative z-10 w-[17px] h-[17px] shrink-0 transition-opacity ${
                  activeNavKey === "stack" ? "opacity-100" : "opacity-70"
                }`}
              />
              {renderExpandableLabel("Stack")}
            </button>
          </motion.nav>

          {/* Standalone sibling CTA pill strictly matched to --nav-h */}
          <div className="pointer-events-auto shrink-0 flex items-center">
            {/* Desktop full pill button */}
            <div className="hidden sm:flex items-center">
              <DotChevronButton
                size="nav"
                label="Get in Touch"
                onMouseEnter={() => setOpenDropdown(null)}
                onClick={() => {
                  playSound("pop");
                  setOpenDropdown(null);
                  onOpenCallModal();
                }}
              />
            </div>

            {/* Mobile standalone circular icon-only pill */}
            <button
              type="button"
              onClick={() => {
                playSound("pop");
                setOpenDropdown(null);
                onOpenCallModal();
              }}
              aria-label="Contact"
              className="sm:hidden h-[var(--nav-h)] w-[var(--nav-h)] rounded-full bg-[#111111] text-white flex items-center justify-center shadow-[0_6px_20px_-8px_rgba(0,0,0,0.28)] active:scale-95 transition-transform"
            >
              <Mail className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>

        {/* Mega Dropdown: PROJECTS (Direct Link + Compressed Image Preview on Hover, No Overlay) */}
        <AnimatePresence>
          {openDropdown === "projects" && (
            <div className="pointer-events-auto pt-3 w-full max-w-[700px]" onMouseEnter={cancelCloseDropdown}>
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={BOUNCY_SPRING}
              className="liquid-glass w-full rounded-3xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4"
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
            </div>
          )}

          {/* Mega Dropdown: PLAYGROUND */}
          {openDropdown === "experiments" && (
            <div className="pointer-events-auto pt-3 w-full max-w-[620px]" onMouseEnter={cancelCloseDropdown}>
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={BOUNCY_SPRING}
              className="liquid-glass w-full rounded-3xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4"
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
            </div>
          )}
        </AnimatePresence>
      </header>

      {/* 2. Left Scroll Rail intentionally removed — navigation focuses on the right-edge Paw Trail */}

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
