import type { Metadata } from "next";
import { SimplePortfolio } from "@/components/simple/simple-portfolio";
import { buildSectionMetadata } from "@/lib/section-metadata";

export const metadata: Metadata = buildSectionMetadata("projects");

export default function ProjectsPage() {
  return <SimplePortfolio initialSection="projects" />;
}
