import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Github } from "lucide-react";
import {
  projects,
  getProjectBySlug,
  getAdjacentProjects,
  personalInfo,
} from "@/lib/data";
import { ScrollCompanionAvatar } from "@/components/simple/avatar-3d";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default function ProjectDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const project = getProjectBySlug(params.slug);
  if (!project) notFound();

  const { next } = getAdjacentProjects(params.slug);

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Clean sebg.ch-inspired Case Study Top Bar */}
      <header className="sticky top-0 z-40 bg-[var(--bg-page)]/85 backdrop-blur-md border-b border-[var(--border-grid)]">
        <div className="max-w-[1060px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/#works"
            className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--text-primary)] hover:opacity-75 transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All works</span>
          </Link>

          <div className="flex items-center gap-2.5">
            {project.githubFe && (
              <a
                href={project.githubFe}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 rounded-full border border-[var(--border-card)] text-[12px] font-medium inline-flex items-center gap-1.5 hover:bg-[var(--bg-tile)] transition-colors"
              >
                <Github className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Repository</span>
              </a>
            )}
            {project.website && (
              <a
                href={project.website}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-1.5 rounded-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[12px] font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity"
              >
                <span>
                  {project.category === "qa" ? "Open QA Sheet" : "Visit site"}
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-[1060px] mx-auto arch-frame px-5 sm:px-10 py-14 sm:py-20">
        {/* Title & Summary */}
        <div className="max-w-[780px] space-y-4 mb-12">
          <span className="inline-block px-3 py-1 rounded-full bg-[var(--bg-tile)] border border-[var(--border-card)] text-[11px] font-mono uppercase text-[var(--text-muted)]">
            {project.category} Case Study
          </span>
          <h1 className="font-display text-[32px] sm:text-[46px] font-semibold tracking-[-0.03em] leading-[1.12] text-[var(--text-primary)]">
            {project.title}
          </h1>
          <p className="text-[16px] sm:text-[18px] text-[var(--text-secondary)] leading-relaxed">
            {project.description}
          </p>
        </div>

        {/* 3-Column Metadata Strip (sebg.ch) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-t border-b border-[var(--border-grid)] mb-12 text-[13px]">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-1">
              Year
            </span>
            <span className="font-medium text-[var(--text-primary)]">
              {project.year || "2025"}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-1">
              Role
            </span>
            <span className="font-medium text-[var(--text-primary)]">
              {project.role || personalInfo.role}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-1">
              Stack &amp; Methods
            </span>
            <span className="font-medium text-[var(--text-primary)]">
              {project.techStack.join(", ")}
            </span>
          </div>
        </div>

        {/* Hero Visual Frame */}
        <div className="rounded-3xl overflow-hidden border border-[var(--border-card)] bg-[var(--bg-tile)] mb-14 shadow-sm">
          <img
            src={project.image}
            alt={project.title}
            className="w-full max-h-[520px] object-cover"
          />
        </div>

        {/* Deep Dive Narrative + Features */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-16">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-[22px] font-semibold text-[var(--text-primary)]">
              Overview &amp; Approach
            </h2>
            <p className="text-[15px] text-[var(--text-secondary)] leading-[1.8] whitespace-pre-line">
              {project.longDescription || project.description}
            </p>
          </div>

          {project.features && project.features.length > 0 && (
            <div className="lg:col-span-5 bg-[var(--bg-tile)] rounded-3xl p-6 border border-[var(--border-card)] h-fit">
              <h3 className="text-[12px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-4">
                Key Deliverables &amp; Findings
              </h3>
              <ul className="space-y-2.5 text-[13.5px] text-[var(--text-primary)] leading-snug">
                {project.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-primary)] mt-2 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Next Project Footer (sebg.ch) */}
        <div className="pt-10 border-t border-[var(--border-grid)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <span className="text-[12px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            Next project
          </span>
          <Link
            href={`/projects/${next.slug}`}
            className="group inline-flex items-center gap-3 font-display text-[22px] sm:text-[28px] font-semibold text-[var(--text-primary)] hover:opacity-75 transition-opacity"
          >
            <span>{next.title}</span>
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </main>

      {/* Bowtie Companion Avatar (sebg.ch Case Study Detail Touch!) */}
      <ScrollCompanionAvatar
        forceVisible={true}
        overrideMood="bowtie"
        overrideSpeech={`This is ${project.title}.`}
      />
    </div>
  );
}
