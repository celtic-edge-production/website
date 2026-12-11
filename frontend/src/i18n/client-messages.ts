import "server-only";
import type { AbstractIntlMessages } from "next-intl";
import { getMessages } from "next-intl/server";

/**
 * Traductions utilisées par des composants client (`useTranslations` dans un fichier
 * "use client"). Seules celles-ci sont envoyées au navigateur : les composants serveur lisent
 * les messages côté serveur, inutile d'embarquer tout le fichier JSON dans chaque page.
 *
 * ⚠️ Un nouveau composant client qui traduit du texte doit ajouter son namespace ici.
 */
const CLIENT_NAMESPACES = [
  "Forms",
  "LocaleSwitcher",
  "Newsletter",
  "Status",
  "ContactPage.form",
  "SubmitPage.form",
] as const;

export async function getClientMessages(): Promise<AbstractIntlMessages> {
  const messages = await getMessages();
  const picked: AbstractIntlMessages = {};

  for (const namespace of CLIENT_NAMESPACES) {
    const path = namespace.split(".");
    let source: unknown = messages;
    let target = picked;
    for (const [i, key] of path.entries()) {
      source = (source as AbstractIntlMessages | undefined)?.[key];
      if (source === undefined) break;
      if (i === path.length - 1) target[key] = source as AbstractIntlMessages;
      else target = (target[key] ??= {}) as AbstractIntlMessages;
    }
  }
  return picked;
}
