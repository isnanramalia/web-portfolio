"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Mail,
  ExternalLink,
  Copy,
  Check,
  Download,
  Send,
  MessageSquare,
} from "lucide-react";
import {
  personalInfo,
  education,
  workExperience,
  projects,
  certificates,
  skillsData,
} from "@/lib/data";
import { playSound } from "@/lib/sound";

/* -------------------- 1. INTERACTIVE GET IN TOUCH MODAL -------------------- */

const CONTACT_TOPICS: {
  id: string;
  label: string;
  bubble: string;
  defaultNote: string;
}[] = [
  {
    id: "QA Role",
    label: "QA Role",
    bubble: "Ready to test, break & safeguard your product!",
    defaultNote: "Hi Isna, we'd love to discuss a QA / Software Tester opportunity.",
  },
  {
    id: "Frontend",
    label: "Frontend Dev",
    bubble: "Let's craft fast, interactive React & Next.js UIs!",
    defaultNote: "Hi Isna, I'd like to discuss a Frontend Developer role or project.",
  },
  {
    id: "Collab",
    label: "Quick Collab",
    bubble: "Always excited for meaningful tech collaborations!",
    defaultNote: "Hi Isna, I saw your portfolio and wanted to collaborate.",
  },
];

export function GetInTouchModal({
  open,
  onClose,
  onToast,
}: {
  open: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}) {
  const [topicIdx, setTopicIdx] = useState(0);
  const [customNote, setCustomNote] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  const activeTopic = CONTACT_TOPICS[topicIdx];
  const finalNote = customNote.trim() || activeTopic.defaultNote;

  const copyEmail = () => {
    navigator.clipboard?.writeText(personalInfo.email).catch(() => {});
    setCopiedEmail(true);
    playSound("success");
    onToast(`Copied ${personalInfo.email}!`);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--bg-card)] rounded-[28px] max-w-[440px] w-full max-h-[85vh] overflow-y-auto p-6 sm:p-7 border border-[var(--border-card)] shadow-2xl"
          >
            {/* Minimal Editorial Header */}
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Open to collaborate
                </span>
                <h3 className="font-display text-[26px] sm:text-[28px] font-semibold tracking-[-0.03em] leading-tight text-[var(--text-primary)]">
                  Let&apos;s talk.
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-[var(--text-muted)] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Interactive Email Copy Bar (single clean surface) */}
            <button
              type="button"
              onClick={copyEmail}
              className="group w-full mb-5 px-4 py-3 rounded-2xl bg-[var(--bg-tile)] hover:bg-black/[0.06] border border-[var(--border-card)] flex items-center justify-between gap-3 text-left transition-colors"
            >
              <span className="text-[13.5px] font-mono text-[var(--text-primary)] truncate">
                {personalInfo.email}
              </span>
              <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--text-muted)] group-hover:text-[var(--text-primary)] shrink-0">
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </span>
            </button>

            {/* Underline Topic Switcher (clean text, zero extra boxed buttons) */}
            <div className="flex items-center gap-5 border-b border-[var(--border-card)] mb-4 overflow-x-auto">
              {CONTACT_TOPICS.map((topic, idx) => {
                const active = topicIdx === idx;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => {
                      playSound("click");
                      setTopicIdx(idx);
                    }}
                    className={`relative pb-2.5 text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                      active
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {topic.label}
                    {active && (
                      <motion.span
                        layoutId="modal-topic-underline"
                        transition={{ type: "spring", stiffness: 420, damping: 30 }}
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#111111]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quiet Note Composer */}
            <textarea
              rows={2}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder={activeTopic.defaultNote}
              className="w-full rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-card)] px-3.5 py-2.5 text-[12.5px] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)] resize-none mb-4"
            />

            {/* Single Primary Action */}
            <a
              href={`mailto:${personalInfo.email}?subject=${encodeURIComponent(
                `[${activeTopic.label}] Portfolio Inquiry`,
              )}&body=${encodeURIComponent(finalNote)}`}
              onClick={() => playSound("pop")}
              className="w-full py-3 px-4 rounded-full bg-[#111111] text-white text-[13px] font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            >
              <Mail className="w-4 h-4" />
              <span>Write an email</span>
            </a>

            {/* Quiet Editorial Inline Links (WhatsApp · LinkedIn · CV) */}
            <div className="mt-4 pt-3.5 border-t border-[var(--border-card)] flex items-center justify-center gap-4 text-[12px] text-[var(--text-secondary)]">
              <a
                href={`https://wa.me/+6283109191936?text=${encodeURIComponent(finalNote)}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => playSound("pop")}
                className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
              >
                <Send className="w-3 h-3" />
                <span>WhatsApp</span>
              </a>
              <span className="opacity-30">&middot;</span>
              <a
                href="https://linkedin.com/in/isnanramalia"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="opacity-30">&middot;</span>
              <a
                href={personalInfo.cvUrl}
                download
                onClick={() => onToast("Downloading CV PDF...")}
                className="inline-flex items-center gap-1 text-[var(--text-primary)] font-medium hover:underline"
              >
                <Download className="w-3 h-3" />
                <span>CV</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------- 2. VIEW AS AI AGENT (MARKDOWN MODAL) -------------------- */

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
${education.map((e) => `- ${e.degree}, ${e.institution} (${e.period}): ${e.description}`).join("\n")}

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
${certificates.map((c) => `- ${c.title}, ${c.issuer} (${c.date})`).join("\n")}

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
                  className="btn-pill-secondary px-3 py-1.5 text-[11.5px] font-medium inline-flex items-center gap-1.5"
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
                  className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-[var(--text-muted)]"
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
