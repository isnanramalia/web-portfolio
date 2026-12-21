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
import {
  IsnaAvatar3D,
  type AvatarCostume,
  type AvatarMood,
} from "@/components/simple/avatar-3d";

/* -------------------- 1. INTERACTIVE GET IN TOUCH MODAL -------------------- */

const CONTACT_TOPICS: {
  id: string;
  label: string;
  mood: AvatarMood;
  costume: AvatarCostume;
  bubble: string;
  defaultNote: string;
}[] = [
  {
    id: "QA Role",
    label: "QA Role",
    mood: "inspector",
    costume: "glasses",
    bubble: "Ready to test, break & safeguard your product!",
    defaultNote: "Hi Isna, we'd love to discuss a QA / Software Tester opportunity.",
  },
  {
    id: "Frontend",
    label: "Frontend Dev",
    mood: "builder",
    costume: "beret",
    bubble: "Let's craft fast, interactive React & Next.js UIs!",
    defaultNote: "Hi Isna, let's chat about a Frontend Developer role or project.",
  },
  {
    id: "Collab",
    label: "Quick Collab",
    mood: "bowtie",
    costume: "bowtie",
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--bg-card)] rounded-3xl max-w-[500px] w-full p-6 sm:p-7 border border-[var(--border-card)] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[var(--text-muted)]" />
                <span className="text-[12px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  Say Hello to {personalInfo.shortName}
                </span>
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

            {/* Interactive Avatar Stage */}
            <div className="rounded-2xl bg-[var(--bg-tile)] border border-[var(--border-card)] p-4 mb-5 flex items-center gap-4">
              <div className="shrink-0 w-[86px]">
                <IsnaAvatar3D
                  mood={customNote ? "celebrate" : activeTopic.mood}
                  costume={activeTopic.costume}
                  size="compact"
                  interactive3D={true}
                  className="!w-[86px] !h-[86px]"
                />
              </div>
              <div className="space-y-1.5 min-w-0">
                <motion.div
                  key={activeTopic.bubble}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="px-3 py-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] text-[12px] font-medium text-[var(--text-primary)] leading-snug"
                >
                  {customNote
                    ? "Ooh, typing a custom note — love it!"
                    : activeTopic.bubble}
                </motion.div>
                <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                  <span>{personalInfo.location}</span>
                  <span>&middot;</span>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] underline underline-offset-2"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-500" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>{personalInfo.email}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Topic Switcher */}
            <div className="space-y-4">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-2">
                  1. Choose Intent
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {CONTACT_TOPICS.map((topic, idx) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => {
                        playSound("click");
                        setTopicIdx(idx);
                      }}
                      className={`py-2 px-3 rounded-xl border text-[12px] font-medium transition-all hover:-translate-y-0.5 ${
                        topicIdx === idx
                          ? "border-[#111111] dark:border-white bg-[#111111] dark:bg-white text-white dark:text-[#111111]"
                          : "border-[var(--border-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-tile)]"
                      }`}
                    >
                      {topic.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Message Composer */}
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-2">
                  2. Quick Note (Optional)
                </span>
                <textarea
                  rows={2}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder={activeTopic.defaultNote}
                  className="w-full rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-card)] px-3.5 py-2.5 text-[12.5px] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--text-primary)] resize-none"
                />
              </div>

              {/* Action Launchers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <a
                  href={`mailto:${personalInfo.email}?subject=${encodeURIComponent(
                    `[${activeTopic.label}] Portfolio Inquiry`,
                  )}&body=${encodeURIComponent(finalNote)}`}
                  onClick={() => playSound("pop")}
                  className="btn-pill-primary py-2.5 px-4 text-[12.5px] font-medium flex items-center justify-center gap-2"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Send via Email</span>
                </a>

                <a
                  href={`https://wa.me/+6283109191936?text=${encodeURIComponent(finalNote)}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => playSound("pop")}
                  className="btn-pill-secondary py-2.5 px-4 text-[12.5px] font-medium flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send via WhatsApp</span>
                </a>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--border-card)] text-[12px]">
                <a
                  href="https://linkedin.com/in/isnanramalia"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={personalInfo.cvUrl}
                  download
                  onClick={() => onToast("Downloading CV PDF...")}
                  className="text-[var(--text-primary)] font-medium inline-flex items-center gap-1.5 hover:underline"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download CV</span>
                </a>
              </div>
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
