import { SimplePortfolio } from "@/components/simple/simple-portfolio";
import { getExperienceMediaMap } from "@/lib/experience-media";

export default function PortfolioPage() {
  const experienceMedia = getExperienceMediaMap();
  return <SimplePortfolio experienceMedia={experienceMedia} />;
}
