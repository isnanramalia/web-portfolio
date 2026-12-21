"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, Plus, RotateCcw } from "lucide-react";
import { personalInfo } from "@/lib/data";
import { playSound } from "@/lib/sound";
import { FadeOnScroll } from "@/components/simple/fade-on-scroll";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  status?: "thinking" | "streaming" | "done";
}

function answerFromIsnaData(query: string): string {
  const q = query.toLowerCase().trim();

  if (
    q === "hi" ||
    q === "hai" ||
    q === "halo" ||
    q === "hello" ||
    q.startsWith("hi ") ||
    q.startsWith("halo ")
  ) {
    return "Hi! Thanks for stopping by. I'm Isna Nur Amalia — a QA Practitioner & Frontend Developer. Feel free to ask about my projects, testing workflow, or experience!";
  }

  if (
    q.includes("tinggal") ||
    q.includes("dimana") ||
    q.includes("lokasi") ||
    q.includes("location") ||
    q.includes("based") ||
    q.includes("semarang") ||
    q.includes("jakarta")
  ) {
    return `I'm based in ${personalInfo.location}. Open to both remote and on-site QA or Frontend opportunities!`;
  }

  if (q.includes("grahcis") || q.includes("exploratory") || q.includes("bug")) {
    return "In Exploratory Testing on GRAHCIS Material Management (Setup Item), I tested 28 features and wrote 154 test cases covering positive, negative, and edge scenarios — uncovering 24 bugs including a critical Add Item save defect with missing mandatory-field feedback.";
  }

  if (q.includes("saucedemo") || q.includes("stlc") || q.includes("manual")) {
    return "For Saucedemo (Swag Labs), I ran a full STLC cycle: Test Plan, 30+ test cases across standard_user, problem_user, and locked_out_user, plus 9 formal bug reports (2 Critical, 4 High, 1 Medium, 2 Low) prioritized by Severity & Priority.";
  }

  if (q.includes("uat") || q.includes("alumni")) {
    return "I led User Acceptance Testing (UAT) on the STI Alumni Website at Dian Nuswantoro University with 75 real respondents, achieving an 84% satisfaction score ('Sangat Memuaskan') and product UX recommendations.";
  }

  if (
    q.includes("srland") ||
    q.includes("internship") ||
    q.includes("work") ||
    q.includes("experience") ||
    q.includes("pengalaman") ||
    q.includes("leolit") ||
    q.includes("sicapa")
  ) {
    return "I interned as a Full Stack Developer at SRLand Properties (Nov 2025 – Feb 2026) building face-recognition HRIS attendance, overtime, leave, and leasing modules. I also built SICAPA (UDINUS Electrical Engineering), interned at Leolit Games (Next.js + Framer Motion), and mentored 49 students at Bengkel Koding.";
  }

  if (
    q.includes("education") ||
    q.includes("gpa") ||
    q.includes("ipk") ||
    q.includes("udinus") ||
    q.includes("kuliah") ||
    q.includes("cert")
  ) {
    return "I graduated with a Bachelor of Computer Science from Dian Nuswantoro University (2022 – 2026, GPA 3.83/4.00). I hold 4 Software Quality Assurance certificates from Board Infinity (2026), Developing Front-End Apps with React from IBM (2025), and Getting Started with Deep Learning from NVIDIA (2024).";
  }

  if (
    q.includes("stack") ||
    q.includes("skill") ||
    q.includes("tool") ||
    q.includes("tech")
  ) {
    return "My stack bridges engineering and QA: React, Next.js, TypeScript, JavaScript, Tailwind CSS, Laravel, PHP, MySQL, Postgres, CodeIgniter, and Python — paired with Postman, Notion, Trello, Excel/Google Sheets, STLC test planning, and exploratory testing.";
  }

  if (
    q.includes("contact") ||
    q.includes("email") ||
    q.includes("kontak") ||
    q.includes("hubungi") ||
    q.includes("cv")
  ) {
    return `You can reach me at ${personalInfo.email}, via WhatsApp, LinkedIn (/in/isnanramalia), or click the CV button in the hero to download my resume!`;
  }

  return "I'm Isna Nur Amalia, a Computer Science graduate (GPA 3.83) based in Jakarta, Indonesia, working across Frontend Development (React, Next.js, Laravel) and Quality Assurance (STLC, Exploratory Testing, UAT). Ask me about GRAHCIS, SRLand Properties, UAT Alumni, or my tech stack!";
}

const PRESETS = [
  { label: "GRAHCIS QA", question: "Tell me about your GRAHCIS exploratory testing" },
  { label: "SRLand & Dev", question: "What did you build at SRLand Properties?" },
  { label: "Location", question: "Kamu tinggal dimana?" },
  { label: "Tech stack", question: "What tools and tech stack do you use?" },
];

export function SimpleAskAiSection() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isAnswering, setIsAnswering] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const thinkRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (thinkRef.current) clearTimeout(thinkRef.current);
    };
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [messages]);

  const sendQuestion = (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || isAnswering) return;

    if (timerRef.current) clearInterval(timerRef.current);
    if (thinkRef.current) clearTimeout(thinkRef.current);

    const userId = `u-${Date.now()}`;
    const assistantId = `a-${Date.now() + 1}`;
    const fullAnswer = answerFromIsnaData(query);

    playSound("pop");
    setInput("");
    setIsAnswering(true);

    // 1. Add user bubble + live "thinking" assistant message
    setMessages((prev) => [
      ...prev,
      { id: userId, role: "user", text: query },
      { id: assistantId, role: "assistant", text: "", status: "thinking" },
    ]);

    // 2. After brief natural pause, stream answer character-by-character
    thinkRef.current = setTimeout(() => {
      let idx = 0;
      timerRef.current = setInterval(() => {
        idx += 2;
        const slice = fullAnswer.slice(0, idx);
        const finished = idx >= fullAnswer.length;

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  text: slice,
                  status: finished ? "done" : "streaming",
                }
              : m,
          ),
        );

        if (finished) {
          if (timerRef.current) clearInterval(timerRef.current);
          setIsAnswering(false);
        }
      }, 18);
    }, 520);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <section
      id="ask-ai"
      className="scroll-mt-20 sm:scroll-mt-24 arch-divider py-20 sm:py-24 px-5 sm:px-8 md:px-14"
    >
      <div className="max-w-[680px] mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8">
          <FadeOnScroll
            as="h2"
            className="font-display text-[22px] sm:text-[26px] font-medium tracking-tight"
          >
            Ask me anything...
          </FadeOnScroll>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (timerRef.current) clearInterval(timerRef.current);
                if (thinkRef.current) clearTimeout(thinkRef.current);
                setIsAnswering(false);
                setMessages([]);
                playSound("click");
              }}
              className="btn-pill-secondary px-3 py-1 text-[11px] font-medium inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear chat</span>
            </button>
          )}
        </div>

        {/* Conversational Chat Thread (Matching Uploaded Image 2) */}
        <AnimatePresence>
          {messages.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="mb-6 space-y-4 max-h-[340px] overflow-y-auto pr-1"
            >
              {messages.map((msg) =>
                msg.role === "user" ? (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="flex justify-end"
                  >
                    <div className="max-w-[82%] rounded-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] px-4 py-2 text-[13.5px] leading-snug shadow-sm">
                      {msg.text}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-3"
                  >
                    {/* Dotted circle AI avatar indicator (from reference) */}
                    <span
                      aria-hidden="true"
                      className={`w-6 h-6 rounded-full border border-dashed border-[var(--text-muted)] shrink-0 mt-0.5 flex items-center justify-center ${
                        msg.status === "thinking" || msg.status === "streaming"
                          ? "animate-spin"
                          : ""
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-muted)]" />
                    </span>

                    <div className="text-[13.5px] sm:text-[14px] text-[var(--text-primary)] leading-relaxed pt-0.5">
                      {msg.status === "thinking" ? (
                        <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)] font-mono text-[12px]">
                          <span>Thinking</span>
                          <span className="inline-flex gap-0.5">
                            <span className="w-1 h-1 rounded-full bg-current animate-bounce" />
                            <span
                              className="w-1 h-1 rounded-full bg-current animate-bounce"
                              style={{ animationDelay: "120ms" }}
                            />
                            <span
                              className="w-1 h-1 rounded-full bg-current animate-bounce"
                              style={{ animationDelay: "240ms" }}
                            />
                          </span>
                        </span>
                      ) : (
                        <>
                          <span>{msg.text}</span>
                          {msg.status === "streaming" && (
                            <span className="inline-block w-1.5 h-3.5 bg-[var(--text-primary)] ml-1 align-middle animate-pulse" />
                          )}
                        </>
                      )}
                    </div>
                  </motion.div>
                ),
              )}
              <div ref={threadEndRef} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Rainbow-Aura Input Box */}
        <form
          onSubmit={handleSubmit}
          className="rainbow-aura bg-[var(--bg-card)] rounded-3xl border border-[var(--border-card)] p-4 transition-all"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about my work, location, QA findings, or experience..."
            className="w-full text-[13.5px] text-[var(--text-primary)] placeholder-[var(--text-muted)] bg-transparent px-1 pt-1 pb-5 focus:outline-none"
            autoComplete="off"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => sendQuestion(PRESETS[0].question)}
                className="w-7 h-7 rounded-full border border-[var(--border-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tile)] flex items-center justify-center transition-colors"
                title="Try sample question"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  disabled={isAnswering}
                  onClick={() => sendQuestion(preset.question)}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-[var(--bg-tile)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-50"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={isAnswering || !input.trim()}
              aria-label="Send question"
              className="w-8 h-8 rounded-full bg-[var(--bg-tile)] hover:bg-[#111111] hover:text-white dark:hover:bg-white dark:hover:text-black text-[var(--text-primary)] flex items-center justify-center transition-colors shrink-0 disabled:opacity-45"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </form>

        <FadeOnScroll tone="secondary">
          <p className="mt-3 text-center text-[10.5px]">
            Answers are written from Isna&apos;s verified portfolio &amp; QA data.
          </p>
        </FadeOnScroll>
      </div>
    </section>
  );
}
