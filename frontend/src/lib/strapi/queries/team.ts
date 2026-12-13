import "server-only";
import type { AppLocale } from "@/i18n/routing";
import { strapiFetchAll } from "../client";
import type { StrapiTeamMember } from "../content-types";

export function fetchTeamMembers(locale: AppLocale) {
  return strapiFetchAll<StrapiTeamMember>("/team-members", {
    query: {
      locale,
      sort: ["sortOrder:asc", "lastName:asc"],
      populate: {
        photo: { fields: ["url", "alternativeText", "width", "height"] },
        links: true,
      },
    },
    tags: ["strapi:team-member"],
  });
}
