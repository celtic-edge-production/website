import "server-only";
import type { AppLocale } from "@/i18n/routing";
import { strapiFetch } from "../client";
import type { StrapiLegalDocument } from "../content-types";

/** Single types Strapi des pages légales (même schéma). */
export const LEGAL_ENDPOINTS = {
  "legal-notice": "/legal-notice",
  "privacy-policy": "/privacy-policy",
} as const;

export type LegalDocumentKind = keyof typeof LEGAL_ENDPOINTS;

export async function fetchLegalDocument(locale: AppLocale, kind: LegalDocumentKind) {
  const response = await strapiFetch<StrapiLegalDocument>(LEGAL_ENDPOINTS[kind], {
    query: {
      locale,
      populate: {
        sections: true,
        seo: {
          populate: { shareImage: { fields: ["url", "alternativeText", "width", "height"] } },
        },
      },
    },
    tags: [`strapi:${kind}`],
  });
  return response?.data ?? null;
}
