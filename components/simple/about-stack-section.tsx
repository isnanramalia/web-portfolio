"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ChevronDown, ExternalLink, Award, BookOpen } from "lucide-react";
import {
  education,
  workExperience,
  certificates,
  skillsData,
} from "@/lib/data";
import { playSound } from "@/lib/sound";
import { FadeOnScroll } from "@/components/simple/fade-on-scroll";
import { SafeImage } from "@/components/simple/safe-image";
import { resolveExperienceImages } from "@/lib/experience-resolver";

/* -------------------- SCROLL-REVEAL WORD-BY-WORD (sebg.ch) -------------------- */

function ScrollRevealParagraph({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.88", "end 0.52"],
  });

  const words = text.split(" ");
  const highlights = new Set([
    "Quality",
    "Assurance",
    "Frontend",
    "React,",
    "Next.js,",
    "Laravel,",
    "154+",
    "STLC",
    "UAT",
    "Jakarta,",
  ]);

  return (
    <p
      ref={ref}
      className="font-display text-[20px] sm:text-[25px] font-medium tracking-tight leading-[1.42] flex flex-wrap gap-x-[0.28em]"
    >
      {words.map((word, idx) => {
        const start = idx / words.length;
        const end = Math.min(1, start + 1.8 / words.length);
        const isAccent = highlights.has(word);
        return (
          <WordToken
            key={`${word}-${idx}`}
            word={word}
            progress={scrollYProgress}
            range={[start, end]}
            isAccent={isAccent}
          />
        );
      })}
    </p>
  );
}

function WordToken({
  word,
  progress,
  range,
  isAccent,
}: {
  word: string;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  range: [number, number];
  isAccent: boolean;
}) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className={
        isAccent
          ? "text-sky-600 dark:text-sky-400"
          : "text-[var(--text-primary)]"
      }
    >
      {word}
    </motion.span>
  );
}

/* -------------------- KNOWLEDGE GRAPH DATA (Isna's Real Stack) -------------------- */

const GRAPH_NODES = [
  {
    id: "qa-stlc",
    label: "Quality Assurance & STLC",
    x: 365,
    y: 225,
    hub: true,
    desc: "Test plans, 180+ test cases, exploratory charters, UAT (84%), and Severity/Priority bug reporting.",
  },
  {
    id: "fe-eng",
    label: "Frontend Engineering",
    x: 535,
    y: 170,
    hub: true,
    desc: "Responsive, SEO-friendly web interfaces with React, Next.js, TypeScript, Tailwind CSS & Framer Motion.",
  },
  {
    id: "be-data",
    label: "Full Stack & Data",
    x: 495,
    y: 320,
    hub: true,
    desc: "End-to-end systems like SICAPA & SRLand HRIS built with Laravel, PHP, MySQL & PostgreSQL.",
  },
  {
    id: "mentoring",
    label: "Leadership & Mentoring",
    x: 695,
    y: 220,
    hub: true,
    desc: "Guided 49 students at Bengkel Koding & managed BTNG 2024 web deployment.",
  },
  {
    id: "exploratory",
    label: "Exploratory Testing",
    x: 235,
    y: 175,
    hub: false,
    desc: "GRAHCIS Setup Item: 28 features, 154 test cases, 24 defects found.",
  },
  {
    id: "postman",
    label: "Postman & APIs",
    x: 270,
    y: 315,
    hub: false,
    desc: "API integration verification and payload validation.",
  },
  {
    id: "uat",
    label: "UAT & Usability",
    x: 395,
    y: 112,
    hub: false,
    desc: "75-respondent UAT study on STI Alumni Website (84% satisfaction).",
  },
  {
    id: "react-next",
    label: "React & Next.js",
    x: 590,
    y: 100,
    hub: false,
    desc: "Server components, accessible UI, and interactive motion.",
  },
  {
    id: "ts-tailwind",
    label: "TypeScript & Tailwind",
    x: 685,
    y: 128,
    hub: false,
    desc: "Type-safe component architectures and responsive layouts.",
  },
  {
    id: "laravel",
    label: "Laravel & PHP",
    x: 410,
    y: 395,
    hub: false,
    desc: "Role-based access, CPL/CPMK grading logic, and REST APIs.",
  },
  {
    id: "sql",
    label: "MySQL & Postgres",
    x: 605,
    y: 392,
    hub: false,
    desc: "Relational ERD design and data integrity checks.",
  },
  {
    id: "notion-trello",
    label: "Notion, Trello & Sheets",
    x: 750,
    y: 325,
    hub: false,
    desc: "Structured QA test matrices, sprint tracking, and documentation.",
  },
];

const GRAPH_EDGES: [string, string][] = [
  ["qa-stlc", "fe-eng"],
  ["qa-stlc", "be-data"],
  ["fe-eng", "be-data"],
  ["fe-eng", "mentoring"],
  ["qa-stlc", "exploratory"],
  ["qa-stlc", "postman"],
  ["qa-stlc", "uat"],
  ["fe-eng", "react-next"],
  ["fe-eng", "ts-tailwind"],
  ["be-data", "laravel"],
  ["be-data", "sql"],
  ["be-data", "postman"],
  ["mentoring", "notion-trello"],
  ["qa-stlc", "notion-trello"],
];

interface MediumArticle {
  title: string;
  link: string;
  pubDate: string;
  readingTime: number;
}

function AdaptiveExperiencePhoto({
  src,
  alt,
  variant = "fanned",
}: {
  src: string;
  alt: string;
  variant?: "fanned" | "strip";
}) {
  const [orientation, setOrientation] = useState<
    "landscape" | "portrait" | "square"
  >("landscape");

  const sizeClass =
    variant === "strip"
      ? orientation === "portrait"
        ? "w-[142px] h-[204px]"
        : orientation === "square"
          ? "w-[170px] h-[170px]"
          : "w-[214px] h-[146px]"
      : orientation === "portrait"
        ? "w-[146px] h-[210px]"
        : orientation === "square"
          ? "w-[174px] h-[174px]"
          : "w-[212px] h-[146px]";

  return (
    <div
      className={`${sizeClass} rounded-2xl overflow-hidden border border-black/10 dark:border-white/15 bg-[var(--bg-card)] p-1.5 shrink-0 transition-[width,height] duration-200`}
    >
      <img
        src={src}
        alt={alt}
        onLoad={(e) => {
          const { naturalWidth, naturalHeight } = e.currentTarget;
          if (!naturalWidth || !naturalHeight) return;
          if (naturalWidth > naturalHeight * 1.12) {
            setOrientation("landscape");
          } else if (naturalHeight > naturalWidth * 1.12) {
            setOrientation("portrait");
          } else {
            setOrientation("square");
          }
        }}
        className="w-full h-full object-cover rounded-xl"
      />
    </div>
  );
}

const ABSTRACT_OFFSETS = [
  { y: -8, rotate: -3.5 },
  { y: 10, rotate: 3.2 },
  { y: -5, rotate: -2.2 },
  { y: 8, rotate: 4 },
  { y: -6, rotate: -3 },
];

function DynamicAlignedImageTrail({
  active,
  label,
  images,
  placeBelow,
  offsetX,
  offsetY,
}: {
  active: boolean;
  label: string;
  images: string[];
  placeBelow: boolean;
  offsetX: ReturnType<typeof useSpring>;
  offsetY: ReturnType<typeof useSpring>;
}) {
  return (
    <AnimatePresence>
      {active && images.length > 0 && (
        <motion.div
          style={{ x: offsetX, y: offsetY }}
          initial={{
            opacity: 0,
            scale: 0.94,
          }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.94 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className={`hidden md:flex items-center gap-3.5 sm:gap-4 absolute right-2 lg:right-6 ${
            placeBelow ? "top-full mt-3" : "bottom-full mb-3"
          } z-40 pointer-events-none`}
        >
          {images.map((src, idx) => {
            const scatter = ABSTRACT_OFFSETS[idx % ABSTRACT_OFFSETS.length];
            return (
              <motion.div
                key={`${label}-${src}-${idx}`}
                initial={{
                  opacity: 0,
                  y: scatter.y + (placeBelow ? -10 : 12),
                  scale: 0.86,
                  rotate: 0,
                }}
                animate={{
                  opacity: 1,
                  y: scatter.y,
                  scale: 1,
                  rotate: scatter.rotate,
                }}
                transition={{
                  type: "spring",
                  stiffness: 220,
                  damping: 22,
                  delay: idx * 0.06,
                }}
              >
                <AdaptiveExperiencePhoto
                  src={src}
                  alt={`${label} documentation ${idx + 1}`}
                  variant="fanned"
                />
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SimpleAboutAndStackSection({
  experienceMedia = {},
  isnaPhotos = [],
}: {
  experienceMedia?: Record<string, string[]>;
  isnaPhotos?: string[];
}) {
  const [expandedRoleKey, setExpandedRoleKey] = useState<string | null>(
    "BNI (via NTT DATA)-0",
  );
  const [expandedEduKey, setExpandedEduKey] = useState<string | null>(null);
  const [aboutTab, setAboutTab] = useState<
    "journey" | "certificates" | "writing"
  >("journey");
  const [activeNodeId, setActiveNodeId] = useState<string>("qa-stlc");
  const [articles, setArticles] = useState<MediumArticle[]>([]);
  const [articlesLoaded, setArticlesLoaded] = useState(false);

  // About Me Photo Gallery hover blur index
  const [hoveredPhotoIdx, setHoveredPhotoIdx] = useState<number | null>(null);

  // Desktop Dynamic Abstract Aligned Image Trail (follows header cursor smoothly, no overlap)
  const [isTouchOnly, setIsTouchOnly] = useState(false);
  const [hoveredOrg, setHoveredOrg] = useState<{
    key: string;
    label: string;
    images: string[];
    placeBelow: boolean;
  } | null>(null);

  const rawShiftX = useMotionValue(0);
  const rawShiftY = useMotionValue(0);
  const smoothShiftX = useSpring(rawShiftX, { stiffness: 140, damping: 22, mass: 0.7 });
  const smoothShiftY = useSpring(rawShiftY, { stiffness: 140, damping: 22, mass: 0.7 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    const sync = () => setIsTouchOnly(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const updateShift = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    rawShiftX.set(nx * 24);
    rawShiftY.set(ny * 10);
  };

  const handleHeaderEnter = (
    e: React.MouseEvent<HTMLButtonElement>,
    key: string,
    orgName: string,
  ) => {
    if (isTouchOnly) return;
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    const images = resolveExperienceImages(orgName, experienceMedia);
    if (images.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateShift(e);
    setHoveredOrg({
      key,
      label: orgName,
      images,
      placeBelow: rect.top < 270,
    });
  };

  const handleHeaderMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isTouchOnly || !hoveredOrg) return;
    updateShift(e);
  };

  const handleHeaderLeave = () => {
    setHoveredOrg(null);
    rawShiftX.set(0);
    rawShiftY.set(0);
  };

  const galleryPhotos = isnaPhotos.length > 0 ? isnaPhotos : ["/foto.jpg"];

  useEffect(() => {
    let active = true;
    fetch("/api/medium")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.articles && Array.isArray(data.articles)) {
          setArticles(data.articles);
        }
        setArticlesLoaded(true);
      })
      .catch(() => {
        if (active) setArticlesLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeNode =
    GRAPH_NODES.find((n) => n.id === activeNodeId) || GRAPH_NODES[0];

  const connectedNodeIds = new Set<string>([activeNodeId]);
  GRAPH_EDGES.forEach(([s, t]) => {
    if (s === activeNodeId || t === activeNodeId) {
      connectedNodeIds.add(s);
      connectedNodeIds.add(t);
    }
  });

  const flattenedRoles = workExperience.flatMap((exp) =>
    exp.roles.map((role, rIdx) => ({
      key: `${exp.company}-${rIdx}`,
      company: exp.company,
      logo: exp.logo,
      website: exp.website,
      ...role,
    })),
  );

  return (
    <>
      {/* ==================== ABOUT & JOURNEY SECTION ==================== */}
      <section
        id="about"
        className="scroll-mt-20 sm:scroll-mt-24 arch-divider py-16 sm:py-20 px-5 sm:px-8 md:px-14"
      >
        <div className="max-w-[780px] mb-12 space-y-5">
          <FadeOnScroll>
            <span className="text-[12px] font-medium text-[var(--text-muted)] block">
              About me
            </span>
          </FadeOnScroll>

          <ScrollRevealParagraph text="I'm Isna Nur Amalia, a Computer Science graduate (GPA 3.83) based in Jakarta, Indonesia — bridging Frontend engineering in React, Next.js, and Laravel, with structured Quality Assurance across STLC, exploratory testing, and UAT." />

          <FadeOnScroll tone="secondary" className="text-[13.5px] sm:text-[14px] leading-[1.75]">
            Because I build software myself, I know how components break under edge cases, async race conditions, and unclear validation. Whether shipping production features at SRLand Properties and Leolit Games or writing 154+ exploratory test cases on GRAHCIS, I care deeply about clarity, reliability, and calm user experiences.
          </FadeOnScroll>
        </div>

        {/* Isna Photo Gallery (public/isna) — hovering one softly blurs the others */}
        <div
          onMouseLeave={() => setHoveredPhotoIdx(null)}
          className="grid grid-cols-2 md:grid-cols-6 gap-3.5 sm:gap-4 mb-16"
        >
          {galleryPhotos.map((src, idx) => {
            const isBlurred =
              hoveredPhotoIdx !== null && hoveredPhotoIdx !== idx;
            const isFocused = hoveredPhotoIdx === idx;
            const colSpanClass =
              galleryPhotos.length === 5
                ? idx < 2
                  ? "md:col-span-3 h-[220px] sm:h-[280px]"
                  : "md:col-span-2 h-[200px] sm:h-[240px]"
                : "md:col-span-2 h-[210px] sm:h-[250px]";

            const lowerSrc = src.toLowerCase();
            const focalClass = lowerSrc.includes("/a.")
              ? "md:object-[50%_18%] object-[50%_18%]"
              : lowerSrc.includes("foto.")
                ? "md:object-[50%_15%] object-[50%_15%]"
                : "object-center";

            return (
              <div
                key={`${src}-${idx}`}
                onMouseEnter={() => setHoveredPhotoIdx(idx)}
                className={`relative rounded-2xl overflow-hidden border border-[var(--border-card)] bg-[var(--bg-tile)] transition-all duration-300 ease-out ${
                  idx === 0 && galleryPhotos.length % 2 === 1
                    ? "col-span-2 md:col-span-3"
                    : ""
                } ${colSpanClass} ${
                  isBlurred
                    ? "blur-[3.5px] opacity-60 scale-[0.985]"
                    : isFocused
                      ? "blur-0 opacity-100 scale-[1.02]"
                      : "blur-0 opacity-100 scale-100"
                }`}
              >
                <SafeImage
                  src={src}
                  alt={`Isna gallery photo ${idx + 1}`}
                  fallbackLabel={`Isna ${idx + 1}`}
                  className={`w-full h-full object-cover ${focalClass}`}
                />
              </div>
            );
          })}
        </div>

        {/* Journey / Certificates / Writing Tabs */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h3 className="font-display text-[20px] font-medium tracking-tight text-[var(--text-primary)]">
              Journey &amp; Credentials
            </h3>
            <div className="flex items-center gap-1 bg-[var(--bg-tile)] p-1 rounded-full border border-[var(--border-card)]">
              {(
                [
                  { id: "journey", label: "Experience & Edu" },
                  {
                    id: "certificates",
                    label: `Certificates (${certificates.length})`,
                  },
                  { id: "writing", label: "Writing" },
                ] as const
              ).map((tab) => {
                const active = aboutTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setAboutTab(tab.id);
                    }}
                    className={`relative px-3.5 py-1.5 rounded-full text-[11.5px] font-medium transition-colors duration-200 ${
                      active
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="about-tab-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-[var(--bg-card)] border border-[var(--border-card)]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={aboutTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
          {aboutTab === "journey" && (
            <div className="divide-y divide-[var(--border-grid)] border-t border-b border-[var(--border-grid)]">
              {flattenedRoles.map((item) => {
                const isOpen = expandedRoleKey === item.key;
                const rowImages = resolveExperienceImages(
                  item.company,
                  experienceMedia,
                );
                return (
                  <div key={item.key} className="relative py-3.5 px-2">
                    {/* Hover effect restricted ONLY to header button (title, company, period) */}
                    <button
                      type="button"
                      onMouseEnter={(e) =>
                        handleHeaderEnter(e, item.key, item.company)
                      }
                      onMouseMove={handleHeaderMove}
                      onMouseLeave={handleHeaderLeave}
                      onClick={() => {
                        playSound("click");
                        setExpandedRoleKey(isOpen ? null : item.key);
                      }}
                      className="w-full text-left grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-center text-[13px] group rounded-xl py-1 px-1.5 -mx-1.5 transition-colors hover:bg-[var(--bg-subtle)]/75"
                    >
                      <div className="sm:col-span-5 font-medium text-[var(--text-primary)] flex items-center gap-2">
                        <span>{item.title}</span>
                      </div>
                      <div className="sm:col-span-4 text-[var(--text-secondary)]">
                        {item.company}
                      </div>
                      <div className="sm:col-span-3 sm:text-right font-mono text-[11.5px] text-[var(--text-muted)] flex items-center sm:justify-end gap-2">
                        <span>{item.period}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </div>
                    </button>

                    {/* Dynamic Non-Overlapping Aligned Image Trail (Desktop hover on header only) */}
                    {!isTouchOnly && (
                      <DynamicAlignedImageTrail
                        active={hoveredOrg?.key === item.key}
                        label={item.company}
                        images={hoveredOrg?.key === item.key ? hoveredOrg.images : []}
                        placeBelow={hoveredOrg?.placeBelow ?? false}
                        offsetX={smoothShiftX}
                        offsetY={smoothShiftY}
                      />
                    )}

                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        transition={{ duration: 0.22 }}
                        className="mt-3 pt-3 border-t border-dashed border-[var(--border-grid)] text-[12.5px] text-[var(--text-secondary)] leading-relaxed pl-1"
                      >
                        <div className="whitespace-pre-line">
                          {item.fullDescription}
                        </div>

                        {/* Mobile & Touch Fallback: Horizontal Scrollable Thumbnail Strip inside expanded accordion */}
                        {rowImages.length > 0 && (
                          <div
                            className={`mt-4 pt-2 flex items-center gap-3 overflow-x-auto pb-2 snap-x snap-mandatory ${
                              isTouchOnly ? "flex" : "md:hidden"
                            }`}
                          >
                            {rowImages.map((src, idx) => (
                              <div key={`${src}-${idx}`} className="snap-start">
                                <AdaptiveExperiencePhoto
                                  src={src}
                                  alt={`${item.company} documentation ${idx + 1}`}
                                  variant="strip"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </div>
                );
              })}

              {/* Education Row (Header hover + expandable accordion with Mobile/Touch strip fallback) */}
              {education.map((edu) => {
                const eduKey = `edu-${edu.institution}`;
                const isEduOpen = expandedEduKey === eduKey;
                const eduImages = resolveExperienceImages(
                  edu.institution,
                  experienceMedia,
                );
                return (
                  <div
                    key={edu.institution}
                    className="relative py-3.5 px-2 bg-[var(--bg-subtle)]/50"
                  >
                    <button
                      type="button"
                      onMouseEnter={(e) =>
                        handleHeaderEnter(e, eduKey, edu.institution)
                      }
                      onMouseMove={handleHeaderMove}
                      onMouseLeave={handleHeaderLeave}
                      onClick={() => {
                        playSound("click");
                        setExpandedEduKey(isEduOpen ? null : eduKey);
                      }}
                      className="w-full text-left grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-center text-[13px] rounded-xl py-1 px-1.5 -mx-1.5 transition-colors hover:bg-[var(--bg-subtle)]/90"
                    >
                      <div className="sm:col-span-5 font-medium text-[var(--text-primary)]">
                        {edu.degree}
                      </div>
                      <div className="sm:col-span-4 text-[var(--text-secondary)]">
                        {edu.institution} &middot; GPA 3.83/4.00
                      </div>
                      <div className="sm:col-span-3 sm:text-right font-mono text-[11.5px] text-[var(--text-muted)] flex items-center sm:justify-end gap-2">
                        <span>{edu.period}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            isEduOpen ? "rotate-180" : ""
                          }`}
                        />
                      </div>
                    </button>

                    {/* Dynamic Non-Overlapping Aligned Image Trail for Education */}
                    {!isTouchOnly && (
                      <DynamicAlignedImageTrail
                        active={hoveredOrg?.key === eduKey}
                        label={edu.institution}
                        images={hoveredOrg?.key === eduKey ? hoveredOrg.images : []}
                        placeBelow={hoveredOrg?.placeBelow ?? false}
                        offsetX={smoothShiftX}
                        offsetY={smoothShiftY}
                      />
                    )}

                    {isEduOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        transition={{ duration: 0.22 }}
                        className="mt-3 pt-3 border-t border-dashed border-[var(--border-grid)] text-[12.5px] text-[var(--text-secondary)] leading-relaxed pl-1"
                      >
                        <div>{edu.description}</div>

                        {eduImages.length > 0 && (
                          <div
                            className={`mt-4 pt-2 flex items-center gap-3 overflow-x-auto pb-2 snap-x snap-mandatory ${
                              isTouchOnly ? "flex" : "md:hidden"
                            }`}
                          >
                            {eduImages.map((src, idx) => (
                              <div key={`${src}-${idx}`} className="snap-start">
                                <AdaptiveExperiencePhoto
                                  src={src}
                                  alt={`${edu.institution} documentation ${idx + 1}`}
                                  variant="strip"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {aboutTab === "certificates" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {certificates.map((cert) => (
                <a
                  key={cert.title}
                  href={cert.credentialUrl || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-neutral-400 transition-colors flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-[var(--bg-tile)] text-[10px] font-mono uppercase text-[var(--text-muted)]">
                      {cert.category}
                    </span>
                    <Award className="w-4 h-4 text-[var(--text-muted)]" />
                  </div>
                  <div>
                    <h4 className="text-[13.5px] font-semibold text-[var(--text-primary)] leading-snug">
                      {cert.title}
                    </h4>
                    <p className="text-[12px] text-[var(--text-muted)] mt-1">
                      {cert.issuer} &middot; {cert.date}
                    </p>
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-secondary)] flex items-center justify-between pt-2 border-t border-[var(--border-card)]">
                    <span className="truncate">ID: {cert.credentialId}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </div>
                </a>
              ))}
            </div>
          )}

          {aboutTab === "writing" && (
            <div className="space-y-3">
              {!articlesLoaded ? (
                <div className="p-6 rounded-2xl bg-[var(--bg-tile)] text-[13px] text-[var(--text-muted)]">
                  Loading Medium articles...
                </div>
              ) : articles.length === 0 ? (
                <div className="p-6 rounded-2xl bg-[var(--bg-tile)] border border-[var(--border-card)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-[14px] font-medium text-[var(--text-primary)]">
                      Read Isna&apos;s notes on Medium
                    </div>
                    <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                      Software testing, frontend craft, and learning reflections at @isnanramalia.
                    </p>
                  </div>
                  <a
                    href="https://medium.com/@isnanramalia"
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[12px] font-medium inline-flex items-center gap-1.5 shrink-0"
                  >
                    <span>Visit Medium</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                articles.map((art) => (
                  <a
                    key={art.link}
                    href={art.link}
                    target="_blank"
                    rel="noreferrer"
                    className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-neutral-400 transition-colors flex items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <BookOpen className="w-4 h-4 text-[var(--text-muted)] mt-1 shrink-0" />
                      <div className="min-w-0">
                        <h4 className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                          {art.title}
                        </h4>
                        <p className="text-[11.5px] font-mono text-[var(--text-muted)] mt-0.5">
                          {art.pubDate} &middot; {art.readingTime} min read
                        </p>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  </a>
                ))
              )}
            </div>
          )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ==================== MY STACK & KNOWLEDGE GRAPH ==================== */}
      <section
        id="stack"
        className="scroll-mt-20 sm:scroll-mt-24 arch-divider py-16 sm:py-20 px-5 sm:px-8 md:px-14"
      >
        <FadeOnScroll className="flex items-end justify-between gap-4 mb-8">
          <h3 className="font-display text-[20px] sm:text-[24px] font-medium tracking-tight text-[var(--text-primary)]">
            My Stack
          </h3>
          <span className="text-[11.5px] font-mono text-[var(--text-muted)]">
            {skillsData.length} Core Tools &amp; Frameworks
          </span>
        </FadeOnScroll>

        {/* Real Skills Icon Grid */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-4 sm:gap-5 py-4 mb-12">
          {skillsData.map((skill) => (
            <div
              key={skill.name}
              title={skill.name}
              className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-neutral-400 transition-colors"
            >
              <div className="w-7 h-7 rounded-md overflow-hidden flex items-center justify-center">
                <SafeImage
                  src={skill.logo}
                  alt={skill.name}
                  compact
                  className="w-7 h-7 object-contain grayscale contrast-125 dark:brightness-110"
                />
              </div>
              <span className="text-[10px] font-mono text-[var(--text-muted)] text-center leading-tight">
                {skill.name}
              </span>
            </div>
          ))}
        </div>

        {/* Interactive Knowledge Graph */}
        <div className="relative w-full overflow-hidden">
          <svg
            viewBox="0 0 1000 470"
            className="w-full h-[310px] sm:h-[420px] select-none"
          >
            {/* Subtle background constellation dots */}
            <g fill="#94A3B8" opacity="0.35">
              {[
                [120, 90],
                [180, 260],
                [210, 390],
                [310, 75],
                [480, 65],
                [640, 60],
                [830, 110],
                [870, 240],
                [820, 410],
                [140, 340],
                [735, 420],
                [285, 415],
              ].map(([cx, cy], idx) => (
                <circle key={idx} cx={cx} cy={cy} r="1.4" />
              ))}
            </g>

            {/* Edges */}
            <g>
              {GRAPH_EDGES.map(([srcId, tgtId]) => {
                const s = GRAPH_NODES.find((n) => n.id === srcId);
                const t = GRAPH_NODES.find((n) => n.id === tgtId);
                if (!s || !t) return null;
                const active = srcId === activeNodeId || tgtId === activeNodeId;
                return (
                  <line
                    key={`${srcId}-${tgtId}`}
                    x1={s.x}
                    y1={s.y}
                    x2={t.x}
                    y2={t.y}
                    stroke={active ? "currentColor" : "#94A3B8"}
                    strokeOpacity={active ? 0.9 : 0.25}
                    strokeWidth={active ? 1.8 : 1}
                    className="transition-all duration-300"
                  />
                );
              })}
            </g>

            {/* Nodes */}
            <g>
              {GRAPH_NODES.map((node) => {
                const isConnected = connectedNodeIds.has(node.id);
                const isSelected = node.id === activeNodeId;
                return (
                  <g
                    key={node.id}
                    onMouseEnter={() => setActiveNodeId(node.id)}
                    onClick={() => {
                      playSound("click");
                      setActiveNodeId(node.id);
                    }}
                    style={{
                      cursor: "pointer",
                      opacity: isConnected ? 1 : 0.28,
                      transition: "opacity 0.25s ease",
                    }}
                  >
                    {isSelected && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={node.hub ? 13 : 9}
                        fill="none"
                        stroke="currentColor"
                        strokeOpacity="0.25"
                        strokeWidth="1.5"
                      />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.hub ? 6 : 4}
                      fill={
                        isSelected || node.hub ? "currentColor" : "#94A3B8"
                      }
                    />
                    <text
                      x={node.x}
                      y={node.y + (node.hub ? 19 : 15)}
                      textAnchor="middle"
                      fill={
                        isSelected || node.hub ? "currentColor" : "#71717A"
                      }
                      fontSize={node.hub ? "12" : "10.5"}
                      fontWeight={node.hub || isSelected ? "600" : "400"}
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          <div className="sm:absolute sm:bottom-4 sm:left-4 sm:max-w-[330px] m-3 sm:m-0 liquid-glass rounded-2xl p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                {activeNode.label}
              </span>
              <span className="text-[9.5px] font-mono px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[var(--text-secondary)] shrink-0">
                {activeNode.hub ? "Core Hub" : "Capability"}
              </span>
            </div>
            <p className="mt-1 text-[11.5px] text-[var(--text-secondary)] leading-snug">
              {activeNode.desc}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
