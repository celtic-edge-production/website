import "server-only";
import { getTranslations } from "next-intl/server";
import type { AppLocale } from "@/i18n/routing";
import type { StrapiArticle } from "@/lib/strapi";
import { env } from "@/lib/env";

/**
 * Gabarits des e-mails du site (HTML + version texte), textes dans `messages/*.json` → `Emails`.
 *
 * Sécurité : toute valeur saisie par un visiteur est échappée (`escapeHtml`). Les accusés de
 * réception envoyés au visiteur ne reprennent AUCUN texte libre saisi (ni nom, ni message) :
 * sinon le formulaire servirait de relais pour envoyer du contenu arbitraire à une adresse
 * arbitraire depuis le domaine du studio.
 */

export interface RenderedMail {
  subject: string;
  html: string;
  text: string;
}

/** Langue des e-mails internes au studio */
const STUDIO_LOCALE: AppLocale = "fr";

/**
 * Charte du site (globals.css) en couleurs pleines : les clients mail ne gèrent ni les
 * variables CSS ni, souvent, la transparence. Les teintes « /xx » du site sont précalculées
 * sur le fond de la carte (surface).
 */
const colors = {
  ink: "#0D1314", // fond de page
  inkDeep: "#0B1010", // texte sur bouton plein
  surface: "#141C1D", // carte
  parchment: "#EDE6D6", // titres
  text: "#C4C6BD", // texte courant (parchemin 80 % sur surface)
  muted: "#9AA5A0", // texte secondaire (mist)
  faint: "#5A6462", // mentions (mist 45 % sur ink)
  teal: "#4FA89A",
  copper: "#B8703F",
  border: "#2D2C26", // copper/18 sur surface
  rule: "#3A3127", // copper/30 sur surface
};

const fonts = {
  display: "'Caesar Dressing', Georgia, 'Times New Roman', serif",
  body: "'Lato', 'Helvetica Neue', Helvetica, Arial, sans-serif",
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Texte sur une ligne (objet, en-têtes) : sans retour à la ligne, longueur bornée. */
export function singleLine(value: string, max = 100): string {
  const line = value.replace(/[\r\n\t]+/g, " ").trim();
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
}

const paragraphs = (value: string) =>
  escapeHtml(value)
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 14px">${p.replace(/\n/g, "<br>")}</p>`)
    .join("");

function languageName(locale: string, displayIn: AppLocale) {
  try {
    return new Intl.DisplayNames([displayIn], { type: "language" }).of(locale) ?? locale;
  } catch {
    return locale;
  }
}

// ─── Outlook.com en thème sombre ───────────────────────────────────────────
//
// Constaté sur le DOM réel d'Outlook.com (web) en thème sombre :
//  - il réécrit les couleurs foncées présentes EN LIGNE (`style="background-color / color"`) avec
//    `!important` (encre #0D1314 → gris rgb(82, 87, 88)), ainsi que l'attribut `bgcolor` ;
//  - il supprime `background-image: linear-gradient(…)` au nettoyage du HTML ;
//  - il ne réécrit PAS le bloc `<style>` (classes simplement préfixées `x_`).
// Donc : les fonds et les textes foncés sont portés par des classes du `<style>`, jamais en
// ligne. Les attributs `bgcolor` restent en repli pour les clients qui suppriment `<style>` :
// une règle CSS l'emporte toujours sur un `bgcolor`, même réécrit par Outlook.
// Les textes clairs (parchemin, texte, mist, sarcelle) restent en ligne : Outlook n'y touche pas.

type ColorKey = keyof typeof colors;

const COLOR_RULES = (Object.entries(colors) as [ColorKey, string][])
  .map(
    ([key, value]) =>
      `.ce-bg-${key} { background-color: ${value} !important; } .ce-c-${key} { color: ${value} !important; }`,
  )
  .join("\n  ");

/** Attributs de fond : classe (prioritaire) + `bgcolor` (repli). `extra` : autres classes. */
const fill = (key: ColorKey, extra = "") =>
  `class="${extra ? `${extra} ` : ""}ce-bg-${key}" bgcolor="${colors[key]}"`;

/** Classe de couleur de texte (couleurs foncées uniquement, cf. ci-dessus). */
const ink = (key: ColorKey) => `class="ce-c-${key}"`;

/** Filet horizontal de 1 px (une bordure CSS foncée serait éclaircie par Outlook.com). */
const hairline = (key: ColorKey, width = "100%") =>
  `<table role="presentation" width="${width}" cellpadding="0" cellspacing="0"><tr><td ${fill(key)} height="1" style="height:1px;line-height:1px;font-size:0;padding:0">&nbsp;</td></tr></table>`;

/** Sur-titre cuivre encadré de filets (« — CONTACT — »), comme `<Eyebrow>` sur le site. */
function eyebrow(label: string) {
  const line = `<td style="width:20px;padding:0">${hairline("copper", "20")}</td>`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 14px"><tr>${line}<td ${ink("copper")} style="padding:0 12px;font-family:${fonts.display};font-size:10px;letter-spacing:4px;text-transform:uppercase;white-space:nowrap">${escapeHtml(label)}</td>${line}</tr></table>`;
}

/** Séparateur : deux filets cuivre et un losange central (`<LineDivider>` du site). */
function divider() {
  const line = `<td style="padding:0">${hairline("rule")}</td>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:26px 0"><tr>${line}<td ${ink("copper")} style="width:28px;padding:0;text-align:center;font-size:9px;line-height:9px">&#9670;</td>${line}</tr></table>`;
}

/**
 * Mise en page commune, dans la charte du site : fond encre, carte « surface » bordée de cuivre,
 * titres Caesar Dressing, accent sarcelle. HTML en tableaux (clients mail).
 * Caesar Dressing et Lato s'affichent dans Apple Mail / iOS / Thunderbird ; Gmail et Outlook utilisent
 * les polices de repli (Georgia, Arial).
 */
async function layout({
  locale,
  preheader,
  eyebrow: eyebrowLabel,
  title,
  body,
}: {
  locale: AppLocale;
  preheader: string;
  eyebrow: string;
  title: string;
  body: string;
}): Promise<string> {
  const t = await getTranslations({ locale, namespace: "Emails.common" });
  const site = env.siteUrl.replace(/^https?:\/\//, "");
  const emblem = `${env.siteUrl}/email/blade.png`;
  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${escapeHtml(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Caesar+Dressing&family=Lato:wght@400;700&display=swap" rel="stylesheet">
<style>
  :root { color-scheme: dark; supported-color-schemes: dark; }
  body { margin: 0; padding: 0; background-color: ${colors.ink}; }
  a { color: ${colors.teal}; }
  ${COLOR_RULES}
  @media (max-width: 600px) { .card { padding: 32px 22px !important; } }
</style>
</head>
<body ${fill("ink")} style="margin:0;padding:0">
<div ${ink("ink")} style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" ${fill("ink")}>
<tr><td align="center" style="padding:36px 14px 44px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px">
<tr><td style="padding:0 4px 22px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding:0 12px 0 0;vertical-align:middle"><img src="${escapeHtml(emblem)}" width="22" height="22" alt="" style="display:block;border:0"></td>
<td style="vertical-align:middle;font-family:${fonts.display};font-size:13px;letter-spacing:5px;text-transform:uppercase;color:${colors.parchment}">Celtic Edge</td>
</tr></table>
</td></tr>
<tr><td style="padding:0">
${hairline("copper")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td ${fill("border")} style="padding:0 1px 1px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td ${fill("surface", "card")} style="padding:40px 36px;font-family:${fonts.body};font-size:15px;line-height:1.7;color:${colors.text}">
${eyebrow(eyebrowLabel)}
<h1 style="margin:0 0 22px;font-family:${fonts.display};font-size:26px;line-height:1.25;font-weight:400;color:${colors.parchment}">${escapeHtml(title)}</h1>
${body}
</td>
</tr></table>
</td>
</tr></table>
</td></tr>
<tr><td ${ink("faint")} style="padding:24px 4px 0;font-family:${fonts.display};font-size:10px;line-height:1.8;letter-spacing:2.5px;text-transform:uppercase">
${escapeHtml(t("footer"))}<br><a href="${escapeHtml(env.siteUrl)}" style="color:${colors.teal};text-decoration:none">${escapeHtml(site)}</a>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

/**
 * Bouton plein sarcelle, texte encre (fond et texte par classes, cf. Outlook.com).
 * `<font color>` : repli du texte pour les clients qui suppriment `<style>` (sinon couleur de
 * lien par défaut, illisible sur sarcelle) ; la classe l'emporte sur l'attribut ailleurs.
 */
function button(href: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0"><tr><td ${fill("teal")}><a href="${escapeHtml(href)}" ${ink("inkDeep")} style="display:inline-block;padding:14px 28px;font-family:${fonts.display};font-size:12px;letter-spacing:3px;text-transform:uppercase;text-decoration:none"><font ${ink("inkDeep")} color="${colors.inkDeep}">${escapeHtml(label)}</font></a></td></tr></table>`;
}

/** Tableau libellé / valeur (mails internes). Les valeurs sont échappées ici. */
function fieldsTable(rows: [label: string, value: string, raw?: boolean][]) {
  const rule = `<tr><td colspan="2" style="padding:0">${hairline("border")}</td></tr>`;
  const cells = rows
    .map(
      ([label, value, raw]) =>
        `<tr><td style="padding:11px 16px 11px 0;vertical-align:top;font-family:${fonts.display};font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${colors.muted};white-space:nowrap">${escapeHtml(label)}</td><td style="padding:10px 0;vertical-align:top;color:${colors.parchment}">${raw ? value : escapeHtml(value)}</td></tr>${rule}`,
    )
    .join("");
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 26px">${rule}${cells}</table>`;
}

/** Signature en capitales Caesar Dressing, couleur parchemin. */
const signature = (text: string) =>
  `<p style="margin:22px 0 0;font-family:${fonts.display};font-size:13px;letter-spacing:2px;text-transform:uppercase;color:${colors.parchment}">${escapeHtml(text)}</p>`;

/** Mention en petits caractères (pourquoi ce mail est reçu). */
const notice = (text: string) =>
  `<p ${ink("faint")} style="margin:0;font-size:12px;line-height:1.6">${escapeHtml(text)}</p>`;

/** Liste à puces en losanges sarcelle (comme les listes « ◈ » du site). */
const topicList = (items: string[]) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 6px">${items
    .map(
      (item) =>
        `<tr><td style="padding:3px 10px 3px 0;vertical-align:top;color:${colors.teal};font-size:12px">&#9672;</td><td style="padding:3px 0;color:${colors.parchment}">${escapeHtml(item)}</td></tr>`,
    )
    .join("")}</table>`;

/** Libellé de section dans le corps (« Message », « Description »). */
const label = (text: string) =>
  `<p style="margin:0 0 10px;font-family:${fonts.display};font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${colors.muted}">${escapeHtml(text)}</p>`;

const textFields = (rows: [string, string][]) =>
  rows.map(([label, value]) => `${label} : ${value}`).join("\n");

const mailtoLink = (email: string) =>
  `<a href="mailto:${escapeHtml(email)}" style="color:${colors.teal}">${escapeHtml(email)}</a>`;

// ─── Contact ───────────────────────────────────────────────────────────────

export interface ContactMessage {
  name: string;
  email: string;
  /** Clé du sujet (`general`, `press`…) */
  topic: string;
  message: string;
  locale: AppLocale;
}

/** Notification au studio (réponse directe au visiteur via Reply-To). */
export async function contactStudioMail(input: ContactMessage): Promise<RenderedMail> {
  const [t, tTopic] = await Promise.all([
    getTranslations({ locale: STUDIO_LOCALE, namespace: "Emails.contactStudio" }),
    getTranslations({ locale: STUDIO_LOCALE, namespace: "ContactPage.form.subjects" }),
  ]);
  const topic = tTopic(input.topic as "general");
  const rows: [string, string][] = [
    [t("fields.name"), input.name],
    [t("fields.email"), input.email],
    [t("fields.topic"), topic],
    [t("fields.language"), languageName(input.locale, STUDIO_LOCALE)],
  ];
  const title = t("title");
  return {
    subject: t("subject", { topic, name: singleLine(input.name, 60) }),
    html: await layout({
      locale: STUDIO_LOCALE,
      preheader: t("intro"),
      eyebrow: t("eyebrow"),
      title,
      body: `<p style="margin:0 0 26px;color:${colors.muted}">${escapeHtml(t("intro"))}</p>${fieldsTable(
        [
          [rows[0][0], rows[0][1]],
          [rows[1][0], mailtoLink(input.email), true],
          [rows[2][0], rows[2][1]],
          [rows[3][0], rows[3][1]],
        ],
      )}${label(t("fields.message"))}${paragraphs(input.message)}`,
    }),
    text: `${title}\n\n${t("intro")}\n\n${textFields(rows)}\n\n${t("fields.message")} :\n${input.message}\n`,
  };
}

/** Accusé de réception au visiteur (aucun texte libre repris : voir l'en-tête du fichier). */
export async function contactAckMail(input: Pick<ContactMessage, "topic" | "locale">) {
  const [t, tTopic] = await Promise.all([
    getTranslations({ locale: input.locale, namespace: "Emails.contactAck" }),
    getTranslations({ locale: input.locale, namespace: "ContactPage.form.subjects" }),
  ]);
  return ackMail(input.locale, {
    subject: t("subject"),
    eyebrow: t("eyebrow"),
    title: t("title"),
    body: t("body", { topic: tTopic(input.topic as "general") }),
    signature: t("signature"),
    notice: t("notice", { site: env.siteUrl.replace(/^https?:\/\//, "") }),
  });
}

async function ackMail(
  locale: AppLocale,
  texts: {
    subject: string;
    eyebrow: string;
    title: string;
    body: string;
    signature: string;
    notice: string;
  },
): Promise<RenderedMail> {
  return {
    subject: texts.subject,
    html: await layout({
      locale,
      preheader: texts.body,
      eyebrow: texts.eyebrow,
      title: texts.title,
      body: `${paragraphs(texts.body)}${signature(texts.signature)}${divider()}${notice(texts.notice)}`,
    }),
    text: `${texts.title}\n\n${texts.body}\n\n${texts.signature}\n\n${texts.notice}\n`,
  };
}

// ─── Projet soumis ─────────────────────────────────────────────────────────

export interface ProjectSubmissionMail {
  name: string;
  email: string;
  studio: string;
  /** Clé du type (`game`, `prototype`…) */
  type: string;
  description: string;
  link: string;
  attachments: string[];
  locale: AppLocale;
  /** Identifiant Strapi du projet (lien vers l'admin) */
  documentId: string;
}

export async function submissionStudioMail(input: ProjectSubmissionMail): Promise<RenderedMail> {
  const [t, tType] = await Promise.all([
    getTranslations({ locale: STUDIO_LOCALE, namespace: "Emails.submissionStudio" }),
    getTranslations({ locale: STUDIO_LOCALE, namespace: "SubmitPage.form.types" }),
  ]);
  const type = tType(input.type as "game");
  const adminUrl = `${env.strapiAdminUrl}/admin/content-manager/collection-types/api::project-submission.project-submission/${encodeURIComponent(input.documentId)}`;
  const none = t("none");
  const rows: [string, string][] = [
    [t("fields.name"), input.name],
    [t("fields.email"), input.email],
    [t("fields.studio"), input.studio || none],
    [t("fields.type"), type],
    [t("fields.link"), input.link || none],
    [t("fields.attachments"), input.attachments.join(", ") || none],
    [t("fields.language"), languageName(input.locale, STUDIO_LOCALE)],
  ];
  const linkCell = input.link
    ? `<a href="${escapeHtml(input.link)}" style="color:${colors.teal}">${escapeHtml(input.link)}</a>`
    : escapeHtml(none);
  const title = t("title");
  return {
    subject: t("subject", { type, name: singleLine(input.name, 60) }),
    html: await layout({
      locale: STUDIO_LOCALE,
      preheader: t("intro"),
      eyebrow: t("eyebrow"),
      title,
      body: `<p style="margin:0 0 26px;color:${colors.muted}">${escapeHtml(t("intro"))}</p>${fieldsTable(
        [
          [rows[0][0], rows[0][1]],
          [rows[1][0], mailtoLink(input.email), true],
          [rows[2][0], rows[2][1]],
          [rows[3][0], rows[3][1]],
          [rows[4][0], linkCell, true],
          [rows[5][0], rows[5][1]],
          [rows[6][0], rows[6][1]],
        ],
      )}${label(t("fields.description"))}${paragraphs(input.description)}${button(adminUrl, t("cta"))}`,
    }),
    text: `${title}\n\n${t("intro")}\n\n${textFields(rows)}\n\n${t("fields.description")} :\n${input.description}\n\n${t("cta")} : ${adminUrl}\n`,
  };
}

export async function submissionAckMail(input: Pick<ProjectSubmissionMail, "type" | "locale">) {
  const [t, tType] = await Promise.all([
    getTranslations({ locale: input.locale, namespace: "Emails.submissionAck" }),
    getTranslations({ locale: input.locale, namespace: "SubmitPage.form.types" }),
  ]);
  return ackMail(input.locale, {
    subject: t("subject"),
    eyebrow: t("eyebrow"),
    title: t("title"),
    body: t("body", { type: tType(input.type as "game") }),
    signature: t("signature"),
    notice: t("notice", { site: env.siteUrl.replace(/^https?:\/\//, "") }),
  });
}

// ─── Newsletter ────────────────────────────────────────────────────────────

export async function newsletterConfirmMail(input: {
  locale: AppLocale;
  confirmUrl: string;
  topics: ("offers" | "news")[];
  validityHours: number;
}): Promise<RenderedMail> {
  const [t, tTopics] = await Promise.all([
    getTranslations({ locale: input.locale, namespace: "Emails.newsletterConfirm" }),
    getTranslations({ locale: input.locale, namespace: "Newsletter.topics" }),
  ]);
  const topics = input.topics.map((topic) => tTopics(topic));
  const body = t("body", { hours: input.validityHours });
  const title = t("title");
  return {
    subject: t("subject"),
    html: await layout({
      locale: input.locale,
      preheader: body,
      eyebrow: t("eyebrow"),
      title,
      body: `${paragraphs(body)}${label(t("topics"))}${topicList(topics)}${button(input.confirmUrl, t("cta"))}<p style="margin:0 0 6px;font-size:12px;color:${colors.muted}">${escapeHtml(t("fallback"))}</p><p style="margin:0;font-size:12px;line-height:1.5;word-break:break-all"><a href="${escapeHtml(input.confirmUrl)}" style="color:${colors.teal}">${escapeHtml(input.confirmUrl)}</a></p>${divider()}${notice(t("notice"))}`,
    }),
    text: `${title}\n\n${body}\n\n${t("topics")}\n${topics.map((topic) => `- ${topic}`).join("\n")}\n\n${t("cta")} : ${input.confirmUrl}\n\n${t("notice")}\n`,
  };
}

// ─── Annonce d'un article (campagne Mailjet) ───────────────────────────────

export interface ArticleAnnouncement {
  locale: AppLocale;
  title: string;
  excerpt: string;
  category: StrapiArticle["category"];
  gameTitle?: string | null;
  /** URL absolue de l'article */
  url: string;
  /** Couverture (URL absolue publique) */
  cover?: { url: string; alt: string } | null;
  /** Lien de désinscription : variable Mailjet (`[[UNSUB_LINK_FR]]`), remplacée à l'envoi */
  unsubscribeUrl: string;
}

/** Annonce d'un nouvel article aux abonnés « Actualités » (envoyée en campagne Mailjet). */
export async function articleAnnouncementMail(input: ArticleAnnouncement): Promise<RenderedMail> {
  const [t, tCategory] = await Promise.all([
    getTranslations({ locale: input.locale, namespace: "Emails.articleAnnouncement" }),
    getTranslations({ locale: input.locale, namespace: "ArticleCategory" }),
  ]);
  const category = tCategory(input.category);
  const eyebrowLabel = input.gameTitle ? `${category} · ${input.gameTitle}` : category;
  const url = escapeHtml(input.url);
  const cover = input.cover
    ? `<a href="${url}" style="display:block;margin:0 0 24px"><img src="${escapeHtml(input.cover.url)}" alt="${escapeHtml(input.cover.alt)}" width="506" style="display:block;width:100%;max-width:506px;height:auto;border:0"></a>`
    : "";
  const unsubscribe = `<p ${ink("faint")} style="margin:0;font-size:12px;line-height:1.6">${escapeHtml(t("notice"))} <a href="${escapeHtml(input.unsubscribeUrl)}" style="color:${colors.muted}">${escapeHtml(t("unsubscribe"))}</a></p>`;

  return {
    subject: t("subject", { title: singleLine(input.title, 120) }),
    html: await layout({
      locale: input.locale,
      preheader: input.excerpt,
      eyebrow: eyebrowLabel,
      title: input.title,
      body: `${cover}${paragraphs(input.excerpt)}${button(input.url, t("cta"))}${divider()}${unsubscribe}`,
    }),
    text: `${eyebrowLabel}\n\n${input.title}\n\n${input.excerpt}\n\n${t("cta")} : ${input.url}\n\n${t("notice")}\n${t("unsubscribe")} : ${input.unsubscribeUrl}\n`,
  };
}
