import type { StaticImageData } from "next/image";
import gamefound from "@/assets/brands/gamefound.png";
import kickstarter from "@/assets/brands/kickstarter.svg";

export interface CampaignPlatform {
  name: string;
  logo: StaticImageData;
}

const platforms: Record<string, CampaignPlatform> = {
  "gamefound.com": { name: "Gamefound", logo: gamefound },
  "kickstarter.com": { name: "Kickstarter", logo: kickstarter },
  // Liens courts de Kickstarter
  "kck.st": { name: "Kickstarter", logo: kickstarter },
};

/** Plateforme de financement reconnue à l'adresse de la campagne, sinon `null`. */
export function getCampaignPlatform(url: string): CampaignPlatform | null {
  const host = URL.parse(url)?.hostname ?? "";
  const domain = Object.keys(platforms).find((d) => host === d || host.endsWith(`.${d}`));
  return domain ? platforms[domain] : null;
}
