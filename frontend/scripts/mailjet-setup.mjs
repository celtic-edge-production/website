/**
 * Prépare le compte Mailjet pour la newsletter du site (idempotent) :
 * - crée les listes « Celtic Edge — Offres » et « Celtic Edge — Actualités » si besoin ;
 * - crée la propriété de contact « langue » (fr / en) utilisée pour cibler les envois ;
 * - affiche les variables à copier dans frontend/.env.local.
 *
 * Usage : pnpm --filter frontend mailjet:setup
 * (lit MAILJET_API_KEY et MAILJET_SECRET_KEY dans frontend/.env.local ou frontend/.env)
 */
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

for (const file of [".env.local", ".env"]) {
  const path = fileURLToPath(new URL(`../${file}`, import.meta.url));
  if (existsSync(path)) process.loadEnvFile(path);
}

const { MAILJET_API_KEY, MAILJET_SECRET_KEY } = process.env;
const API = (process.env.MAILJET_API_URL || "https://api.mailjet.com").replace(/\/$/, "");
if (!MAILJET_API_KEY || !MAILJET_SECRET_KEY) {
  console.error("MAILJET_API_KEY et MAILJET_SECRET_KEY sont requis (frontend/.env.local).");
  process.exit(1);
}

const LISTS = [
  { env: "MAILJET_LIST_OFFERS_ID", name: "Celtic Edge — Offres" },
  { env: "MAILJET_LIST_NEWS_ID", name: "Celtic Edge — Actualités" },
];
const LANGUAGE_PROPERTY = "langue";

async function mailjet(method, path, body) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Basic ${Buffer.from(`${MAILJET_API_KEY}:${MAILJET_SECRET_KEY}`).toString("base64")}`,
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(`Mailjet ${response.status} sur ${path} : ${JSON.stringify(payload)}`);
  }
  return payload;
}

// Propriété « langue »
const { Data: properties } = await mailjet("GET", "/v3/REST/contactmetadata?Limit=1000");
if (properties.some((p) => p.Name === LANGUAGE_PROPERTY)) {
  console.log(`✔ Propriété « ${LANGUAGE_PROPERTY} » : déjà présente`);
} else {
  await mailjet("POST", "/v3/REST/contactmetadata", {
    Datatype: "str",
    Name: LANGUAGE_PROPERTY,
    NameSpace: "static",
  });
  console.log(`✔ Propriété « ${LANGUAGE_PROPERTY} » : créée`);
}

// Listes
const { Data: existing } = await mailjet("GET", "/v3/REST/contactslist?Limit=1000");
const lines = [];
for (const list of LISTS) {
  let found = existing.find((l) => l.Name === list.name && !l.IsDeleted);
  if (found) {
    console.log(`✔ Liste « ${list.name} » : déjà présente (${found.ID})`);
  } else {
    found = (await mailjet("POST", "/v3/REST/contactslist", { Name: list.name })).Data[0];
    console.log(`✔ Liste « ${list.name} » : créée (${found.ID})`);
  }
  lines.push(`${list.env}=${found.ID}`);
}
if (!process.env.NEWSLETTER_TOKEN_SECRET) {
  lines.push(`NEWSLETTER_TOKEN_SECRET=${randomBytes(32).toString("base64url")}`);
}

console.log(
  "\nÀ copier dans frontend/.env.local (et dans les variables du serveur en production) :\n",
);
console.log(lines.join("\n"));
console.log("");
