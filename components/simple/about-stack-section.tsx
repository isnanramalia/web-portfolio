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
          ? "text-sky-600"
          : "text-[var(--text-primary)]"
      }
    >
      {word}
    </motion.span>
  );
}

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
      className={`${sizeClass} rounded-2xl overflow-hidden border border-[var(--border-card)] bg-[var(--bg-card)] shrink-0 transition-[width,height] duration-200`}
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
        className="w-full h-full object-cover"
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
  const [articles, setArticles] = useState<MediumArticle[]>([]);
  const [articlesLoaded, setArticlesLoaded] = useState(false);

  // About Me Photo Gallery hover blur index + frosted-glass lightbox state
  const [hoveredPhotoIdx, setHoveredPhotoIdx] = useState<number | null>(null);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState<number | null>(null);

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
                  ? "md:col-span-3 h-[200px] md:h-[280px]"
                  : "md:col-span-2 h-[200px] md:h-[240px]"
                : "md:col-span-2 h-[200px] md:h-[250px]";

            const lowerSrc = src.toLowerCase();
            const focalClass = lowerSrc.includes("/a.")
              ? "md:object-[50%_18%] object-[50%_18%]"
              : lowerSrc.includes("foto.")
                ? "md:object-[50%_15%] object-[50%_15%]"
                : "object-center";

            return (
              <button
                key={`${src}-${idx}`}
                type="button"
                onMouseEnter={() => setHoveredPhotoIdx(idx)}
                onClick={() => {
                  playSound("click");
                  setSelectedPhotoIdx(idx);
                }}
                aria-label={`Open photo ${idx + 1}`}
                className={`relative rounded-2xl overflow-hidden border border-[var(--border-card)] bg-[var(--bg-tile)] text-left transition-[filter,opacity,transform] duration-300 ease-out cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)] ${
                  idx >= 3 ? "hidden md:block" : ""
                } ${
                  idx === 0 && galleryPhotos.length % 2 === 1
                    ? "col-span-2 md:col-span-3"
                    : ""
                } ${colSpanClass} ${
                  isBlurred ? "blur-[3px] opacity-65" : "blur-0 opacity-100"
                }`}
              >
                <SafeImage
                  src={src}
                  alt={`Isna gallery photo ${idx + 1}`}
                  fallbackLabel={`Isna ${idx + 1}`}
                  className={`w-full h-full object-cover ${focalClass} transition-transform duration-500 ease-out ${
                    isFocused ? "scale-[1.08]" : "scale-100"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Frosted-Glass Lightbox Modal on Gallery Photo Click */}
        <AnimatePresence>
          {selectedPhotoIdx !== null && galleryPhotos[selectedPhotoIdx] && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              onClick={() => setSelectedPhotoIdx(null)}
              className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-8 bg-white/55 backdrop-blur-xl saturate-150"
              role="dialog"
              aria-modal="true"
              aria-label={`Photo ${selectedPhotoIdx + 1} preview`}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-[820px] w-full max-h-[84vh] rounded-3xl overflow-hidden border border-black/10 bg-white/80 backdrop-blur-md shadow-[0_24px_80px_-16px_rgba(0,0,0,0.22)]"
              >
                <img
                  src={galleryPhotos[selectedPhotoIdx]}
                  alt={`Isna gallery photo ${selectedPhotoIdx + 1}`}
                  className="w-full h-full max-h-[80vh] object-contain bg-neutral-100/60"
                />
                <button
                  type="button"
                  onClick={() => setSelectedPhotoIdx(null)}
                  aria-label="Close photo preview"
                  className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/85 backdrop-blur-md border border-black/10 text-[12px] font-medium text-[#111111] shadow-sm hover:bg-white transition-colors"
                >
                  Close
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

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
                    className="px-4 py-2 rounded-full bg-[#111111] text-white text-[12px] font-medium inline-flex items-center gap-1.5 shrink-0"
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

      {/* ==================== MY STACK ==================== */}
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
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-4 sm:gap-5 py-4">
          {skillsData.map((skill) => (
            <div
              key={skill.name}
              title={skill.name}
              className="group flex flex-col items-center gap-2 p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] hover:border-neutral-400 transition-colors"
            >
              <div className="w-7 h-7 rounded-md overflow-hidden flex items-center justify-center">
                <SafeImage
                  src={skill.logo}
                  alt={skill.name}
                  compact
                  className="w-7 h-7 object-contain grayscale contrast-125 group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-300"
                />
              </div>
              <span className="text-[10px] font-mono text-[var(--text-muted)] text-center leading-tight">
                {skill.name}
              </span>
            </div>
          ))}
        </div>

      </section>
    </>
  );
}
