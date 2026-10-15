import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { hasLocale } from "next-intl";
import { routing, type AppLocale } from "@/i18n/routing";
import { env } from "@/lib/env";

/**
 * Jeton du lien de confirmation d'inscription (double opt-in), signé HMAC-SHA256.
 * Il porte toute la demande (e-mail, contenus, langue, expiration) : rien n'est stocké
 * côté serveur avant la confirmation.
 */

export const TOKEN_VALIDITY_HOURS = 48;

export interface NewsletterRequest {
  email: string;
  offers: boolean;
  news: boolean;
  locale: AppLocale;
}

interface Payload {
  e: string;
  o: 0 | 1;
  n: 0 | 1;
  l: string;
  /** Expiration (secondes Unix) */
  x: number;
}

const DEV_SECRET = "dev-only-newsletter-secret-change-me-in-production";

function secret(): string {
  const value = env.mail.newsletterSecret;
  if (value && value.length >= 32) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error("NEWSLETTER_TOKEN_SECRET manquant ou trop court (32 caractères minimum).");
  }
  return DEV_SECRET;
}

const sign = (data: string) => createHmac("sha256", secret()).update(data).digest("base64url");

export function createConfirmationToken(request: NewsletterRequest, now = Date.now()): string {
  const payload: Payload = {
    e: request.email,
    o: request.offers ? 1 : 0,
    n: request.news ? 1 : 0,
    l: request.locale,
    x: Math.floor(now / 1000) + TOKEN_VALIDITY_HOURS * 3600,
  };
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${data}.${sign(data)}`;
}

export type TokenResult =
  | { ok: true; request: NewsletterRequest }
  | { ok: false; reason: "invalid" | "expired"; locale: AppLocale };

/** Vérifie signature et expiration. La langue est renvoyée même en cas d'échec (page d'erreur). */
export function verifyConfirmationToken(token: string, now = Date.now()): TokenResult {
  const fail = (reason: "invalid" | "expired", locale: AppLocale = routing.defaultLocale) =>
    ({ ok: false, reason, locale }) as const;

  const [data, signature, extra] = token.split(".");
  if (!data || !signature || extra !== undefined) return fail("invalid");

  const expected = Buffer.from(sign(data));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return fail("invalid");
  }

  let payload: Payload;
  try {
    payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as Payload;
  } catch {
    return fail("invalid");
  }
  const locale = hasLocale(routing.locales, payload.l) ? payload.l : routing.defaultLocale;
  if (typeof payload.e !== "string" || typeof payload.x !== "number")
    return fail("invalid", locale);
  if (payload.x * 1000 < now) return fail("expired", locale);

  return {
    ok: true,
    request: { email: payload.e, offers: payload.o === 1, news: payload.n === 1, locale },
  };
}
