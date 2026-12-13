"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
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

interface TrailCard {
  id: number;
  src: string;
  x: number;
  y: number;
  rotate: number;
  dx: number;
  dy: number;
}

export function SimpleAboutAndStackSection({
  experienceMedia = {},
}: {
  experienceMedia?: Record<string, string[]>;
}) {
  const [expandedRoleKey, setExpandedRoleKey] = useState<string | null>(
    "SRLand Properties-0",
  );
  const [aboutTab, setAboutTab] = useState<
    "journey" | "certificates" | "writing"
  >("journey");
  const [activeNodeId, setActiveNodeId] = useState<string>("qa-stlc");
  const [articles, setArticles] = useState<MediumArticle[]>([]);
  const [articlesLoaded, setArticlesLoaded] = useState(false);

  // Smooth Cursor Image Trail state
  const [trailCards, setTrailCards] = useState<TrailCard[]>([]);
  const lastSpawnPosRef = useRef({ x: -999, y: -999, time: 0 });
  const trailSeqRef = useRef(0);
  const imgIdxRef = useRef(0);
  const trailTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      trailTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const spawnTrailCard = (
    clientX: number,
    clientY: number,
    orgName: string,
    force = false,
  ) => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const images = resolveExperienceImages(orgName, experienceMedia);
    if (images.length === 0) return;

    const now = performance.now();
    const dist = Math.hypot(
      clientX - lastSpawnPosRef.current.x,
      clientY - lastSpawnPosRef.current.y,
    );
    const elapsed = now - lastSpawnPosRef.current.time;

    if (!force && (dist < 76 || elapsed < 155)) return;
    if (force && elapsed < 190) return;

    lastSpawnPosRef.current = { x: clientX, y: clientY, time: now };

    const src = images[imgIdxRef.current % images.length];
    imgIdxRef.current += 1;

    const id = ++trailSeqRef.current;
    const rotate = (Math.random() - 0.5) * 12;
    const dx = (Math.random() - 0.5) * 20;
    const dy = -12 - Math.random() * 14;

    setTrailCards((prev) => [
      ...prev.slice(-4),
      { id, src, x: clientX, y: clientY, rotate, dx, dy },
    ]);

    const timerId = window.setTimeout(() => {
      setTrailCards((prev) => prev.filter((c) => c.id !== id));
    }, 1050);
    trailTimersRef.current.push(timerId);
  };

  const resetTrailCursor = () => {
    lastSpawnPosRef.current = { x: -999, y: -999, time: performance.now() };
  };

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

        {/* 3-Card Real Portfolio Collage */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end mb-16">
          <div className="md:col-span-4 h-[230px] rounded-2xl overflow-hidden relative border border-[var(--border-card)] bg-[var(--bg-tile)]">
            <SafeImage
              src="/project/grahcis.jpg"
              alt="GRAHCIS QA Exploratory Testing"
              fallbackLabel="GRAHCIS QA"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 bg-black/75 text-white text-[10.5px] px-2.5 py-1 rounded-full">
              154 Test Cases &middot; GRAHCIS QA
            </span>
          </div>

          <div className="md:col-span-4 h-[290px] rounded-2xl overflow-hidden relative border border-[var(--border-card)] bg-[#18181B]">
            <SafeImage
              src="/foto.jpg"
              alt="Isna Nur Amalia"
              fallbackLabel="Isna Nur Amalia"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 bg-white/20 backdrop-blur-xs text-white text-[10.5px] px-2.5 py-1 rounded-full">
              Isna Nur Amalia &middot; UDINUS &apos;26
            </span>
          </div>

          <div className="md:col-span-4 h-[215px] rounded-2xl overflow-hidden relative border border-[var(--border-card)] bg-[#0F172A]">
            <SafeImage
              src="/project/leolit.png"
              alt="Leolit Games Company Profile"
              fallbackLabel="Leolit Games"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 bg-black/75 text-white text-[10.5px] px-2.5 py-1 rounded-full">
              Next.js &amp; Motion &middot; Leolit Games
            </span>
          </div>
        </div>

        {/* Journey / Certificates / Writing Tabs */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h3 className="font-display text-[20px] font-medium tracking-tight text-[var(--text-primary)]">
              Journey &amp; Credentials
            </h3>
            <div className="flex items-center gap-1.5 bg-[var(--bg-tile)] p-1 rounded-full border border-[var(--border-card)]">
              {(
                [
                  { id: "journey", label: "Experience & Edu" },
                  {
                    id: "certificates",
                    label: `Certificates (${certificates.length})`,
                  },
                  { id: "writing", label: "Writing" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setAboutTab(tab.id);
                  }}
                  className={`px-3 py-1 rounded-full text-[11.5px] font-medium transition-all ${
                    aboutTab === tab.id
                      ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xs"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {aboutTab === "journey" && (
            <div
              onMouseLeave={resetTrailCursor}
              className="divide-y divide-[var(--border-grid)] border-t border-b border-[var(--border-grid)]"
            >
              {flattenedRoles.map((item) => {
                const isOpen = expandedRoleKey === item.key;
                return (
                  <div
                    key={item.key}
                    onMouseEnter={(e) =>
                      spawnTrailCard(e.clientX, e.clientY, item.company, true)
                    }
                    onPointerMove={(e) =>
                      spawnTrailCard(e.clientX, e.clientY, item.company, false)
                    }
                    className="py-3.5 px-2 transition-colors hover:bg-[var(--bg-subtle)]/60"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setExpandedRoleKey(isOpen ? null : item.key);
                      }}
                      className="w-full text-left grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-center text-[13px] group"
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

                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        transition={{ duration: 0.22 }}
                        className="mt-3 pt-3 border-t border-dashed border-[var(--border-grid)] text-[12.5px] text-[var(--text-secondary)] leading-relaxed whitespace-pre-line pl-1"
                      >
                        {item.fullDescription}
                      </motion.div>
                    )}
                  </div>
                );
              })}

              {/* Education Row */}
              {education.map((edu) => (
                <div
                  key={edu.institution}
                  onMouseEnter={(e) =>
                    spawnTrailCard(e.clientX, e.clientY, edu.institution, true)
                  }
                  onPointerMove={(e) =>
                    spawnTrailCard(e.clientX, e.clientY, edu.institution, false)
                  }
                  className="py-3.5 px-2 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-center text-[13px] bg-[var(--bg-subtle)]/50 transition-colors hover:bg-[var(--bg-subtle)]/80"
                >
                  <div className="sm:col-span-5 font-medium text-[var(--text-primary)]">
                    {edu.degree}
                  </div>
                  <div className="sm:col-span-4 text-[var(--text-secondary)]">
                    {edu.institution} &middot; GPA 3.83/4.00
                  </div>
                  <div className="sm:col-span-3 sm:text-right font-mono text-[11.5px] text-[var(--text-muted)]">
                    {edu.period}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Smooth Floating Cursor Image Trail Portal Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden hidden md:block"
          >
            <AnimatePresence>
              {trailCards.map((card) => (
                <motion.div
                  key={card.id}
                  initial={{
                    opacity: 0,
                    scale: 0.72,
                    x: card.x - 64,
                    y: card.y - 46,
                    rotate: card.rotate * 0.4,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    x: card.x - 64 + card.dx,
                    y: card.y - 54 + card.dy,
                    rotate: card.rotate,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.86,
                    y: card.y - 36 + card.dy,
                  }}
                  transition={{
                    duration: 0.52,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute top-0 left-0 w-[136px] h-[96px] rounded-2xl overflow-hidden border border-black/15 dark:border-white/20 bg-[var(--bg-card)] p-1 shadow-xl"
                >
                  <SafeImage
                    src={card.src}
                    alt="Experience memory"
                    compact
                    className="w-full h-full object-cover rounded-xl"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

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
