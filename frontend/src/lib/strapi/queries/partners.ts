import "server-only";
import { strapiFetchAll } from "../client";
import type { StrapiPartner } from "../content-types";

/** Partenaires publiés (contenu non traduit : pas de paramètre `locale`). */
export function fetchPartners() {
  return strapiFetchAll<StrapiPartner>("/partners", {
    query: {
      fields: ["name", "url", "sortOrder"],
      populate: { logo: { fields: ["url", "alternativeText", "width", "height"] } },
      sort: ["sortOrder:asc", "name:asc"],
    },
    tags: ["strapi:partner"],
  });
}
