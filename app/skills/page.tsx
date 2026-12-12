import type { Metadata } from "next";
import { SimplePortfolio } from "@/components/simple/simple-portfolio";
import { buildSectionMetadata } from "@/lib/section-metadata";

export const metadata: Metadata = buildSectionMetadata("skills");

export default function SkillsPage() {
  return <SimplePortfolio initialSection="skills" />;
}
