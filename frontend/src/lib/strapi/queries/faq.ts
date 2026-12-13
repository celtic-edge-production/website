import "server-only";
import type { AppLocale } from "@/i18n/routing";
import { strapiFetchAll } from "../client";
import type { StrapiFaqItem } from "../content-types";

export function fetchFaqItems(locale: AppLocale) {
  return strapiFetchAll<StrapiFaqItem>("/faq-items", {
    query: {
      locale,
      fields: ["question", "answer", "category", "sortOrder"],
      sort: ["sortOrder:asc", "createdAt:asc"],
    },
    tags: ["strapi:faq-item"],
  });
}
