import { NextResponse, type NextRequest } from "next/server";
import { getPathname } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { env } from "@/lib/env";
import { subscribeConfirmed } from "@/lib/newsletter/subscribe";
import { verifyConfirmationToken } from "@/lib/newsletter/token";

/**
 * Lien du mail de confirmation (double opt-in) : vérifie le jeton signé, inscrit l'adresse
 * aux listes Mailjet, puis redirige vers la page de résultat (statique) dans la bonne langue.
 * L'opération est idempotente : cliquer deux fois sur le lien ne pose pas de problème.
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? "";
  const result = verifyConfirmationToken(token);

  const redirectTo = (locale: AppLocale, href: "/newsletter/confirmation" | "/newsletter/erreur") =>
    NextResponse.redirect(new URL(getPathname({ locale, href }), env.siteUrl), 303);

  if (!result.ok) return redirectTo(result.locale, "/newsletter/erreur");

  try {
    await subscribeConfirmed(result.request);
  } catch (error) {
    console.error("[newsletter] confirmation", error);
    return redirectTo(result.request.locale, "/newsletter/erreur");
  }
  return redirectTo(result.request.locale, "/newsletter/confirmation");
}
