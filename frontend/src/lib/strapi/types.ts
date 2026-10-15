/**
 * Types génériques de l'API REST Strapi 5 (format "flattened", sans `attributes`).
 * Les types de contenu métier sont déclarés dans `./content-types.ts`.
 */

export interface StrapiPagination {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
}

export interface StrapiResponse<T> {
  data: T;
  meta: { pagination?: StrapiPagination };
}

export interface StrapiErrorBody {
  data: null;
  error: {
    status: number;
    name: string;
    message: string;
    details?: unknown;
  };
}

/** Champs communs à tout document Strapi 5 */
export interface StrapiDocument {
  id: number;
  documentId: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  locale?: string | null;
}

export interface StrapiImageFormat {
  url: string;
  width: number;
  height: number;
  mime: string;
  size: number;
}

export interface StrapiMedia {
  id: number;
  documentId: string;
  url: string;
  alternativeText: string | null;
  caption: string | null;
  width: number | null;
  height: number | null;
  mime: string;
  formats: Partial<Record<"thumbnail" | "small" | "medium" | "large", StrapiImageFormat>> | null;
}
