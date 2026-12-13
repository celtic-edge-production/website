import { revalidateTag } from "next/cache";
import { env } from "@/lib/env";
import { STRAPI_CACHE_TAG } from "@/lib/strapi";

/**
 * Webhook Strapi (Settings → Webhooks) → régénère les pages sans rebuild complet.
 * Désactivé tant que REVALIDATE_SECRET n'est pas défini.
 *
 * Header attendu : `x-revalidate-secret: <REVALIDATE_SECRET>`
 */
export async function POST(request: Request) {
  if (!env.revalidateSecret) {
    return Response.json({ revalidated: false, reason: "disabled" }, { status: 404 });
  }

  if (request.headers.get("x-revalidate-secret") !== env.revalidateSecret) {
    return Response.json({ revalidated: false, reason: "unauthorized" }, { status: 401 });
  }

  revalidateTag(STRAPI_CACHE_TAG, "max");
  return Response.json({ revalidated: true, now: Date.now() });
}
