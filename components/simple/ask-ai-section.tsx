"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, Plus, X } from "lucide-react";
import { playSound } from "@/lib/sound";

function answerFromIsnaData(query: string): string {
  const q = query.toLowerCase();

  if (q.includes("grahcis") || q.includes("exploratory") || q.includes("bug")) {
    return "In Exploratory Testing on GRAHCIS Material Management (Setup Item), Isna tested 28 features and authored 154 test cases covering positive, negative, and edge scenarios — uncovering 24 bugs including a critical Add Item save defect with missing mandatory-field feedback.";
  }

  if (q.includes("saucedemo") || q.includes("stlc") || q.includes("manual")) {
    return "For Saucedemo (Swag Labs), Isna ran a full STLC cycle: Test Plan, 30+ test cases across standard_user, problem_user, and locked_out_user, and 9 formal bug reports (2 Critical, 4 High, 1 Medium, 2 Low) prioritized by Severity & Priority.";
  }

  if (q.includes("uat") || q.includes("alumni")) {
    return "Isna led User Acceptance Testing (UAT) on the STI Alumni Website at Dian Nuswantoro University with 75 real respondents, achieving an 84% satisfaction score ('Sangat Memuaskan') and actionable UX recommendations.";
  }

  if (q.includes("srland") || q.includes("internship") || q.includes("work") || q.includes("experience")) {
    return "Isna interned as a Full Stack Developer at SRLand Properties (Nov 2025 – Feb 2026), building face-recognition HRIS attendance, overtime tracking, leave management, and leasing plan CRUD dashboards. Previously she also built SICAPA (UDINUS Electrical Engineering), interned at Leolit Games (Next.js + Framer Motion), and mentored 49 students at Bengkel Koding.";
  }

  if (q.includes("education") || q.includes("gpa") || q.includes("udinus") || q.includes("cert")) {
    return "Isna graduated with a Bachelor of Computer Science from Dian Nuswantoro University (2022 – 2026, GPA 3.83/4.00). She holds 4 Software Quality Assurance certificates from Board Infinity (2026), Developing Front-End Apps with React from IBM (2025), and Getting Started with Deep Learning from NVIDIA (2024).";
  }

  if (q.includes("stack") || q.includes("skill") || q.includes("tool") || q.includes("tech")) {
    return "Her stack bridges development and QA: React, Next.js, TypeScript, JavaScript, Tailwind CSS, Laravel, PHP, MySQL, Postgres, CodeIgniter, and Python — paired with Postman, Notion, Trello, Excel/Google Sheets, STLC test planning, and exploratory testing.";
  }

  return "Isna Nur Amalia is a Computer Science graduate (GPA 3.83) based in Semarang, Indonesia, working across Frontend Development (React, Next.js, Laravel) and Quality Assurance (STLC, Exploratory Testing, UAT, and Bug Reporting). Try asking about GRAHCIS, SRLand Properties, UAT Alumni, or her tech stack!";
}

const PRESETS = [
  {
    label: "GRAHCIS QA",
    question: "Tell me about your GRAHCIS exploratory testing project",
  },
  {
    label: "SRLand & Dev",
    question: "What did you build at SRLand Properties & Leolit Games?",
  },
  {
    label: "Education & Certs",
    question: "Tell me about your education, GPA, and certificates",
  },
  {
    label: "Tech stack",
    question: "What tools and tech stack do you use?",
  },
];

export function SimpleAskAiSection() {
  const [input, setInput] = useState("");
  const [answer, setAnswer] = useState("");
  const [showResponse, setShowResponse] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const streamAnswer = (q: string) => {
    const full = answerFromIsnaData(q);
    if (timerRef.current) clearInterval(timerRef.current);
    setShowResponse(true);
    setAnswer("");
    playSound("pop");

    let idx = 0;
    timerRef.current = setInterval(() => {
      idx++;
      setAnswer(full.slice(0, idx));
      if (idx >= full.length && timerRef.current) {
        clearInterval(timerRef.current);
      }
    }, 12);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    streamAnswer(trimmed);
  };

  return (
    <section
      id="ask-ai"
      className="scroll-mt-20 sm:scroll-mt-24 arch-divider py-20 sm:py-24 px-5 sm:px-8 md:px-14"
    >
      <div className="max-w-[680px] mx-auto">
        <h2 className="font-display text-[22px] sm:text-[26px] font-medium tracking-tight text-[var(--text-primary)] mb-10">
          Ask me anything...
        </h2>

        <form
          onSubmit={handleSubmit}
          className="rainbow-aura bg-[var(--bg-card)] rounded-3xl border border-[var(--border-card)] p-4 transition-all"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about GRAHCIS QA, SRLand internship, UAT results, or stack..."
            className="w-full text-[13.5px] text-[var(--text-primary)] placeholder-[var(--text-muted)] bg-transparent px-1 pt-1 pb-5 focus:outline-none"
            autoComplete="off"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const p = PRESETS[0].question;
                  setInput(p);
                  streamAnswer(p);
                }}
                className="w-7 h-7 rounded-full border border-[var(--border-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center"
                title="Try sample question"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setInput(preset.question);
                    streamAnswer(preset.question);
                  }}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-[var(--bg-tile)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              aria-label="Send question"
              className="w-8 h-8 rounded-full bg-[var(--bg-tile)] hover:bg-[#111111] hover:text-white dark:hover:bg-white dark:hover:text-black text-[var(--text-primary)] flex items-center justify-center transition-colors shrink-0"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </form>

        <p className="mt-3 text-center text-[10.5px] text-[var(--text-muted)]">
          Answers are generated directly from Isna&apos;s verified portfolio &amp; QA data.
        </p>

        {showResponse && (
          <div className="mt-5 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-card)] p-5 text-left">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10.5px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                Isna Portfolio Assistant
              </span>
              <button
                type="button"
                onClick={() => setShowResponse(false)}
                aria-label="Close answer"
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
              {answer}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
