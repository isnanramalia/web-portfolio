"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Mail,
  ExternalLink,
  Github,
  Copy,
  Check,
  Download,
  ArrowRight,
} from "lucide-react";
import {
  personalInfo,
  education,
  workExperience,
  projects,
  certificates,
  skillsData,
  type Project,
} from "@/lib/data";
import { playSound } from "@/lib/sound";

/* -------------------- 1. GET IN TOUCH / BOOK A CALL MODAL -------------------- */

export function GetInTouchModal({
  open,
  onClose,
  onToast,
}: {
  open: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}) {
  const [selectedTopic, setSelectedTopic] = useState("QA Role");

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--bg-card)] rounded-3xl max-w-[440px] w-full p-6 sm:p-7 border border-[var(--border-card)] shadow-2xl"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] flex items-center justify-center font-display font-bold text-sm">
                  {personalInfo.monogram}
                </span>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    Connect with {personalInfo.shortName}
                  </h3>
                  <p className="text-[11.5px] text-[var(--text-muted)]">
                    {personalInfo.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center text-[var(--text-muted)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-2">
                  Topic
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {["QA Role", "Frontend", "Collab"].map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setSelectedTopic(topic);
                      }}
                      className={`py-2 px-3 rounded-xl border text-[12px] font-medium transition-colors ${
                        selectedTopic === topic
                          ? "border-[#111111] dark:border-white bg-[#111111] dark:bg-white text-white dark:text-[#111111]"
                          : "border-[var(--border-card)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 pt-1">
                <a
                  href={`mailto:${personalInfo.email}?subject=${encodeURIComponent(
                    `[${selectedTopic}] Hello from your portfolio!`,
                  )}`}
                  className="w-full py-3 px-4 rounded-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[13px] font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <Mail className="w-4 h-4" />
                  <span>Email {personalInfo.email}</span>
                </a>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={personalInfo.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 px-4 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[12.5px] font-medium text-[var(--text-primary)] flex items-center justify-center gap-1.5 hover:opacity-85"
                  >
                    <span>WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={personalInfo.cvUrl}
                    download
                    onClick={() => onToast("Downloading CV PDF...")}
                    className="py-2.5 px-4 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[12.5px] font-medium text-[var(--text-primary)] flex items-center justify-center gap-1.5 hover:opacity-85"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download CV</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------- 2. CASE STUDY QUICK PREVIEW MODAL -------------------- */

export function CaseStudyModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--bg-card)] rounded-3xl max-w-[580px] w-full p-6 sm:p-8 border border-[var(--border-card)] shadow-2xl max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="text-[11px] font-mono text-[var(--text-muted)] uppercase">
                  #{project.category} &middot; {project.year || "2025"}
                </span>
                <h3 className="text-xl font-semibold text-[var(--text-primary)] mt-0.5">
                  {project.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="w-8 h-8 rounded-full hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center text-[var(--text-muted)] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-44 rounded-2xl overflow-hidden border border-[var(--border-card)] bg-[var(--bg-tile)] mb-5">
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-[14px] text-[var(--text-secondary)] leading-relaxed mb-4">
              {project.longDescription || project.description}
            </p>

            {project.features && project.features.length > 0 && (
              <div className="bg-[var(--bg-tile)] rounded-2xl p-4 border border-[var(--border-card)] space-y-1.5 mb-5">
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Highlights &amp; Findings
                </div>
                <ul className="space-y-1 text-[12.5px] text-[var(--text-primary)]">
                  {project.features.map((feat) => (
                    <li key={feat}>&bull; {feat}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-2">
                {project.website && (
                  <a
                    href={project.website}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-full border border-[var(--border-card)] text-[12px] font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 hover:bg-[var(--bg-tile)]"
                  >
                    <span>
                      {project.category === "qa" ? "View QA Sheet" : "Live Site"}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {project.githubFe && (
                  <a
                    href={project.githubFe}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-full border border-[var(--border-card)] text-[12px] font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 hover:bg-[var(--bg-tile)]"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                  </a>
                )}
              </div>

              <Link
                href={`/projects/${project.slug}`}
                onClick={onClose}
                className="px-5 py-2 rounded-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[12.5px] font-medium inline-flex items-center gap-1.5"
              >
                <span>Full Case Study</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------- 3. VIEW AS AI AGENT (MARKDOWN MODAL - poulo.site) -------------------- */

export function AiAgentModal({
  open,
  onClose,
  onToast,
}: {
  open: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  const markdownSummary = `# ${personalInfo.name}
**Role:** ${personalInfo.role}
**Location:** ${personalInfo.location}
**Email:** ${personalInfo.email}

## Education
${education.map((e) => `- ${e.degree} — ${e.institution} (${e.period}): ${e.description}`).join("\n")}

## Experience
${workExperience
  .map((w) =>
    w.roles
      .map((r) => `- **${r.title}** at ${w.company} (${r.period}): ${r.shortDescription}`)
      .join("\n"),
  )
  .join("\n")}

## Selected Projects & QA Work (${projects.length})
${projects.map((p) => `- [${p.category.toUpperCase()}] **${p.title}**: ${p.description}`).join("\n")}

## Certifications
${certificates.map((c) => `- ${c.title} — ${c.issuer} (${c.date})`).join("\n")}

## Tech & QA Stack
${skillsData.map((s) => s.name).join(", ")}
`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(markdownSummary).catch(() => {});
    setCopied(true);
    playSound("success");
    onToast("Copied Markdown profile!");
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--bg-card)] rounded-3xl max-w-[660px] w-full p-6 border border-[var(--border-card)] shadow-2xl max-h-[85vh] flex flex-col"
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[var(--border-card)]">
              <div>
                <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
                  Agent View (Markdown Summary)
                </h3>
                <p className="text-[11.5px] text-[var(--text-muted)]">
                  Clean structured portfolio text for recruiters &amp; AI agents
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[11.5px] font-medium inline-flex items-center gap-1.5"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? "Copied" : "Copy MD"}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center text-[var(--text-muted)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <pre className="mt-4 p-4 rounded-2xl bg-[var(--bg-tile)] border border-[var(--border-card)] text-[11.5px] font-mono text-[var(--text-secondary)] whitespace-pre-wrap overflow-y-auto leading-relaxed">
              {markdownSummary}
            </pre>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
