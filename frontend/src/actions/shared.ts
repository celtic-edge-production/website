import "server-only";
import { headers } from "next/headers";
import { hasLocale } from "next-intl";
import { routing, type AppLocale } from "@/i18n/routing";
import { isRateLimited } from "@/lib/rate-limit";

/** État renvoyé par une Server Action de formulaire (sérialisable, affiché par `useActionState`). */
export interface FormState<Field extends string = string> {
  status: "idle" | "success" | "error";
  /** Erreurs par champ */
  errors?: Partial<Record<Field, string>>;
  /** Erreur globale (réseau, quota…) */
  message?: string;
  /** Valeurs saisies, renvoyées pour pré-remplir le formulaire (rendu sans JavaScript) */
  values?: Partial<Record<Field, string>>;
}

/** Langue du formulaire (champ caché), validée contre les langues du site. */
export function formLocale(formData: FormData): AppLocale {
  const value = formData.get("locale");
  return typeof value === "string" && hasLocale(routing.locales, value)
    ? value
    : routing.defaultLocale;
}

/** Champ piège invisible : rempli uniquement par les robots. */
export function isHoneypotFilled(formData: FormData): boolean {
  const value = formData.get("website");
  return typeof value === "string" && value.length > 0;
}

export async function clientKey(scope: string): Promise<string> {
  const h = await headers();
  // X-Real-IP est posé par le reverse proxy (Nginx Proxy Manager : $remote_addr) et ne peut
  // pas être falsifié par le visiteur. Le PREMIER élément de X-Forwarded-For, lui, vient du
  // visiteur (le proxy ajoute l'IP réelle à la fin) : s'y fier rendrait la limite contournable.
  const ip =
    h.get("x-real-ip")?.trim() || h.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
  return `${scope}:${ip}`;
}

export async function tooManyRequests(scope: string): Promise<boolean> {
  return isRateLimited(await clientKey(scope), { max: 5, windowMs: 10 * 60 * 1000 });
}

/** Champ texte nettoyé (espaces de bord retirés, retours à la ligne normalisés en `\n`). */
export function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : "";
}

export function checked(formData: FormData, key: string): boolean {
  return formData.get(key) === "on";
}
