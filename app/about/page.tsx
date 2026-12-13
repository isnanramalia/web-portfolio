import type { Metadata } from "next";
import { SimplePortfolio } from "@/components/simple/simple-portfolio";
import { buildSectionMetadata } from "@/lib/section-metadata";
import {
  getExperienceMediaMap,
  getIsnaGalleryPhotos,
} from "@/lib/experience-media";

export const metadata: Metadata = buildSectionMetadata("about");

export default function AboutPage() {
  const experienceMedia = getExperienceMediaMap();
  const isnaPhotos = getIsnaGalleryPhotos();
  return (
    <SimplePortfolio
      initialSection="about"
      experienceMedia={experienceMedia}
      isnaPhotos={isnaPhotos}
    />
  );
}
