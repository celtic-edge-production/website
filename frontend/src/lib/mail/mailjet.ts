import "server-only";
import { env } from "@/lib/env";

/**
 * Client Mailjet minimal (API REST, sans dépendance) : envoi transactionnel (Send API v3.1),
 * inscription aux listes de contacts (newsletter) et campagnes (annonce des articles).
 *
 * Sans clés Mailjet en développement, les e-mails sont affichés dans la console du serveur
 * (« mode journal ») pour pouvoir tester les formulaires sans compte.
 */

export interface MailAddress {
  email: string;
  name?: string;
}

export interface MailMessage {
  to: MailAddress;
  replyTo?: MailAddress;
  subject: string;
  html: string;
  text: string;
  /** Identifiant libre, visible dans les statistiques Mailjet (ex. `contact-studio`) */
  customId?: string;
}

export class MailError extends Error {
  constructor(
    message: string,
    readonly status = 0,
  ) {
    super(message);
    this.name = "MailError";
  }
}

const isConfigured = () => Boolean(env.mail.apiKey && env.mail.secretKey);

/** Sans clés : journal en développement, erreur en production. */
function assertConfiguredOrLog(label: string, details: unknown): boolean {
  if (isConfigured()) return true;
  if (process.env.NODE_ENV === "production") {
    throw new MailError("Mailjet non configuré (MAILJET_API_KEY / MAILJET_SECRET_KEY).");
  }
  console.info(`[mail:journal] ${label}\n${JSON.stringify(details, null, 2)}`);
  return false;
}

async function mailjet<T>(
  method: "GET" | "POST" | "PUT",
  path: string,
  body?: unknown,
): Promise<T> {
  const auth = Buffer.from(`${env.mail.apiKey}:${env.mail.secretKey}`).toString("base64");
  let response: Response;
  try {
    response = await fetch(`${env.mail.apiUrl}${path}`, {
      method,
      headers: {
        Authorization: `Basic ${auth}`,
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch (cause) {
    throw new MailError(`Mailjet injoignable (${(cause as Error).message})`);
  }

  const payload = (await response.json().catch(() => null)) as T | null;
  if (!response.ok) {
    throw new MailError(
      `Mailjet ${response.status} sur ${path} : ${JSON.stringify(payload) ?? response.statusText}`,
      response.status,
    );
  }
  return payload as T;
}

const toMailjet = (address: MailAddress) => ({
  Email: address.email,
  ...(address.name ? { Name: address.name } : {}),
});

interface SendResponse {
  Messages: { Status: "success" | "error"; Errors?: { ErrorMessage: string }[] }[];
}

/** Envoie un ou plusieurs e-mails (un message par destinataire). */
export async function sendMails(messages: MailMessage[]): Promise<void> {
  const log = messages.map(({ to, replyTo, subject, text }) => ({ to, replyTo, subject, text }));
  if (!assertConfiguredOrLog("envoi", log)) return;

  const from = { Email: env.mail.fromEmail, Name: env.mail.fromName };
  const result = await mailjet<SendResponse>("POST", "/v3.1/send", {
    SandboxMode: env.mail.sandbox,
    Messages: messages.map((m) => ({
      From: from,
      To: [toMailjet(m.to)],
      ...(m.replyTo ? { ReplyTo: toMailjet(m.replyTo) } : {}),
      Subject: m.subject,
      TextPart: m.text,
      HTMLPart: m.html,
      ...(m.customId ? { CustomID: m.customId } : {}),
    })),
  });

  const failed = result.Messages.filter((m) => m.Status !== "success");
  if (failed.length > 0) {
    const reasons = failed.flatMap((m) => m.Errors?.map((e) => e.ErrorMessage) ?? []);
    throw new MailError(`Envoi refusé par Mailjet : ${reasons.join(" ; ") || "raison inconnue"}`);
  }
}

/**
 * Ajoute (ou réabonne) un contact à une liste. `addforce` : la personne vient de confirmer
 * explicitement son inscription, on lève donc un éventuel désabonnement précédent.
 */
export async function addContactToList(
  listId: number,
  contact: { email: string; properties?: Record<string, string> },
): Promise<void> {
  if (!assertConfiguredOrLog(`inscription à la liste ${listId}`, contact)) return;
  await mailjet("POST", `/v3/REST/contactslist/${listId}/managecontact`, {
    Email: contact.email,
    Action: "addforce",
    ...(contact.properties ? { Properties: contact.properties } : {}),
  });
}

// ─── Campagnes (envoi à une liste) ─────────────────────────────────────────

interface Collection<T> {
  Count: number;
  Data: T[];
}

export interface CampaignDraft {
  ID: number;
  Title: string;
  Status: number | string;
}

/** Segments résolus (nom → ID), mis en cache pour la durée du processus. */
const segments = new Map<string, number>();

/**
 * Segment Mailjet (« contact filter ») : retrouvé par son nom, créé s'il n'existe pas.
 * `expression` : syntaxe Mailjet, ex. `(langue="fr")`.
 */
export async function ensureSegment(name: string, expression: string): Promise<number> {
  const cached = segments.get(name);
  if (cached) return cached;

  const { Data: existing } = await mailjet<Collection<{ ID: number; Name: string }>>(
    "GET",
    "/v3/REST/contactfilter?Limit=1000",
  );
  const id =
    existing.find((filter) => filter.Name === name)?.ID ??
    (
      await mailjet<Collection<{ ID: number }>>("POST", "/v3/REST/contactfilter", {
        Name: name,
        Expression: expression,
        Description: "Créé automatiquement par le site (annonce des articles).",
      })
    ).Data[0].ID;
  segments.set(name, id);
  return id;
}

/** Brouillon de campagne de la liste dont le titre contient `marker` (dédoublonnage). */
export async function findCampaignDraft(
  listId: number,
  marker: string,
): Promise<CampaignDraft | null> {
  const { Data } = await mailjet<Collection<CampaignDraft>>(
    "GET",
    `/v3/REST/campaigndraft?ContactsList=${listId}&Limit=1000`,
  );
  return Data.find((draft) => draft.Title?.includes(marker)) ?? null;
}

export interface CampaignInput {
  listId: number;
  segmentId?: number;
  /** Langue de la campagne côté Mailjet (ex. `fr_FR`) */
  locale: string;
  /** Titre interne (visible dans Mailjet, sert au dédoublonnage) */
  title: string;
  /** Titre donné au brouillon si l'envoi échoue (pour qu'un nouvel essai reste possible) */
  failedTitle: string;
  subject: string;
  html: string;
  text: string;
}

/**
 * Crée une campagne (brouillon + contenu) puis l'envoie immédiatement.
 * `MAILJET_SANDBOX=true` : le brouillon est créé mais pas envoyé (vérification dans Mailjet).
 * Sans clés en développement : journal console, retourne `null`.
 */
export async function sendCampaign(
  input: CampaignInput,
): Promise<{ draftId: number; sent: boolean } | null> {
  const summary = {
    list: input.listId,
    title: input.title,
    subject: input.subject,
    text: input.text,
  };
  if (!assertConfiguredOrLog("campagne", summary)) return null;

  const draft = (
    await mailjet<Collection<{ ID: number }>>("POST", "/v3/REST/campaigndraft", {
      Locale: input.locale,
      Sender: env.mail.fromName,
      SenderName: env.mail.fromName,
      SenderEmail: env.mail.fromEmail,
      Subject: input.subject,
      Title: input.title,
      ContactsListID: input.listId,
      ...(input.segmentId ? { SegmentationID: input.segmentId } : {}),
    })
  ).Data[0];

  try {
    await mailjet("POST", `/v3/REST/campaigndraft/${draft.ID}/detailcontent`, {
      "Html-part": input.html,
      "Text-part": input.text,
    });
    if (env.mail.sandbox) return { draftId: draft.ID, sent: false };
    await mailjet("POST", `/v3/REST/campaigndraft/${draft.ID}/send`, {});
    return { draftId: draft.ID, sent: true };
  } catch (error) {
    // Le brouillon raté ne doit pas bloquer une nouvelle tentative (dédoublonnage par titre)
    await mailjet("PUT", `/v3/REST/campaigndraft/${draft.ID}`, { Title: input.failedTitle }).catch(
      () => undefined,
    );
    throw error;
  }
}
