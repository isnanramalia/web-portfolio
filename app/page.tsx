import { SimplePortfolio } from "@/components/simple/simple-portfolio";
import {
  getExperienceMediaMap,
  getIsnaGalleryPhotos,
} from "@/lib/experience-media";

export default function PortfolioPage() {
  const experienceMedia = getExperienceMediaMap();
  const isnaPhotos = getIsnaGalleryPhotos();
  return (
    <SimplePortfolio
      experienceMedia={experienceMedia}
      isnaPhotos={isnaPhotos}
    />
  );
}
