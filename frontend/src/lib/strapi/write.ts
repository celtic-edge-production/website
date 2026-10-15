import "server-only";
import { env } from "@/lib/env";
import { StrapiError } from "./client";
import type { StrapiErrorBody } from "./types";

/**
 * Appels d'écriture vers Strapi (Server Actions uniquement), avec le token « frontend-write ».
 * Ce token n'a accès qu'à la route de dépôt de projet.
 */
async function strapiWrite<T>(path: string, body: BodyInit, contentType?: string): Promise<T> {
  if (!env.strapiWriteToken) {
    throw new StrapiError("STRAPI_WRITE_TOKEN manquant : formulaires désactivés.", 0, path);
  }

  let response: Response;
  try {
    response = await fetch(`${env.strapiUrl}/api${path}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${env.strapiWriteToken}`,
        ...(contentType ? { "Content-Type": contentType } : {}),
      },
      body,
      cache: "no-store",
    });
  } catch (cause) {
    throw new StrapiError(`Strapi injoignable (${(cause as Error).message})`, 0, path);
  }

  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as StrapiErrorBody | null;
    throw new StrapiError(error?.error?.message ?? response.statusText, response.status, path);
  }
  return (await response.json()) as T;
}

/** Dépôt d'un projet (multipart : champs texte + pièces jointes `attachments`). */
export function submitProject(form: FormData) {
  return strapiWrite<{ data: { documentId: string } }>("/project-submissions/submit", form);
}
