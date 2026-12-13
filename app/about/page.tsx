import type { Metadata } from "next";
import { SimplePortfolio } from "@/components/simple/simple-portfolio";
import { buildSectionMetadata } from "@/lib/section-metadata";
import { getExperienceMediaMap } from "@/lib/experience-media";

export const metadata: Metadata = buildSectionMetadata("about");

export default function AboutPage() {
  const experienceMedia = getExperienceMediaMap();
  return (
    <SimplePortfolio
      initialSection="about"
      experienceMedia={experienceMedia}
    />
  );
}
