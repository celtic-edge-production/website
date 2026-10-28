# E-mails (Mailjet)

Le site envoie ses e-mails avec [Mailjet](https://www.mailjet.com/) (société française, données hébergées dans l'UE) via son API REST, depuis les Server Actions. Aucune clé n'arrive au navigateur.

## Ce que le site envoie

| Déclencheur             | E-mail                               | Destinataire                        | Répondre à | En cas d'échec Mailjet                              |
| ----------------------- | ------------------------------------ | ----------------------------------- | ---------- | --------------------------------------------------- |
| Formulaire Contact      | Notification du message              | `MAIL_STUDIO_TO`                    | Visiteur   | Erreur affichée, saisie conservée                   |
| Formulaire Contact      | Accusé de réception                  | Visiteur                            | Studio     | Ignoré (le studio a déjà le message)                |
| Soumettre un projet     | Notification + lien vers Strapi      | `MAIL_STUDIO_TO`                    | Porteur    | Ignoré (le projet est enregistré dans Strapi)       |
| Soumettre un projet     | Confirmation de réception            | Porteur du projet                   | Studio     | Ignoré                                              |
| Inscription newsletter  | Lien de confirmation (double opt-in) | Nouvel abonné                       | —          | Erreur affichée                                     |
| Article publié (Strapi) | Annonce de l'article (campagne)      | Abonnés « Actualités » de la langue | —          | Erreur journalisée, nouvel essai à la republication |

- Les e-mails au studio sont toujours en français ; ceux aux visiteurs dans la langue du formulaire.
- Répondre à une notification écrit directement au visiteur (en-tête « Répondre à »).
- L'annonce des nouveaux articles part automatiquement (voir ci-dessous). Les autres newsletters
  (offres, promotions…) se rédigent et s'envoient depuis Mailjet (campagnes).

Code : `src/lib/mail/mailjet.ts` (client API), `src/lib/mail/templates.ts` (gabarits HTML + texte),
textes dans `messages/*.json` → `Emails`, actions dans `src/actions/`.

## Direction artistique

Les e-mails reprennent la charte du site (`src/lib/mail/templates.ts`) : fond encre, carte
« surface » bordée de cuivre, sur-titre cuivre encadré de filets, titres Caesar Dressing, séparateur à
losange, bouton sarcelle, emblème Blade en en-tête (`public/email/blade.png`, chargé depuis
`NEXT_PUBLIC_SITE_URL` : il n'apparaît pas dans les e-mails envoyés depuis un poste local).

Limites propres aux clients mail :

- **Polices** : Caesar Dressing et Lato s'affichent dans Apple Mail, iOS et Thunderbird ; Gmail et Outlook
  utilisent les polices de repli (Georgia pour les titres, Arial pour le texte).
- **Coins biseautés** (`chamfer`) : non reproduits (aucun client mail fiable ne gère `clip-path`) ;
  boutons et cartes sont à angles droits.
- **Mode sombre (Outlook.com / nouvel Outlook)** : le gabarit est déclaré sombre
  (`color-scheme: dark`), mais Outlook en thème sombre recolore quand même. Constaté sur son DOM :
  - il réécrit les couleurs foncées **écrites en ligne** (`style="background-color / color"`)
    avec `!important` (encre `#0D1314` → gris `rgb(82, 87, 88)`), et l'attribut `bgcolor` ;
  - il **supprime** `background-image: linear-gradient(…)` ;
  - il ne touche **pas** au bloc `<style>`.

  D'où la règle du gabarit : **aucun fond ni texte foncé en ligne**. Les fonds passent par
  `fill(couleur)` (classe `ce-bg-*` du `<style>` + `bgcolor` de repli : une classe l'emporte sur
  l'attribut, même réécrit), les textes foncés (cuivre, gris, encre) par `ink(couleur)` (classe
  `ce-c-*`), les filets et le cadre de la carte par `hairline()` (jamais de `border` foncée).
  Les textes clairs (parchemin, texte, mist, sarcelle) restent en ligne : Outlook n'y touche pas.
  Les clients qui suppriment `<style>` (Gmail avec un compte non Google) gardent les fonds via
  `bgcolor` ; le texte du bouton y passe par `<font color>`.

## Newsletter : double opt-in

1. Le formulaire envoie un e-mail contenant un lien signé (HMAC-SHA256, valable 48 h). **Rien n'est
   enregistré** à ce stade.
2. Le clic sur le lien (`/api/newsletter/confirm`) inscrit l'adresse dans les listes Mailjet choisies
   puis redirige vers `/fr/newsletter/confirmation` (ou la page d'erreur si le lien est invalide/expiré).
3. Le lien peut être cliqué plusieurs fois sans effet de bord.

Listes Mailjet :

| Liste                    | Variable                 | Case du formulaire                       |
| ------------------------ | ------------------------ | ---------------------------------------- |
| Celtic Edge — Offres     | `MAILJET_LIST_OFFERS_ID` | Offres exclusives, ventes et promotions  |
| Celtic Edge — Actualités | `MAILJET_LIST_NEWS_ID`   | Actualités de Celtic Edge et de nos jeux |

Un abonné aux deux contenus est dans les deux listes. Chaque contact porte la propriété `langue`
(`fr` / `en`) : dans Mailjet, créer un segment `langue = "fr"` pour envoyer chaque campagne dans la
bonne langue. Le lien de désinscription est ajouté automatiquement par Mailjet aux campagnes.

Le formulaire du pied de page inscrit aux actualités uniquement ; celui de l'accueil propose les deux.

## Annonce automatique des nouveaux articles

Publier un article dans Strapi l'annonce aux abonnés de la liste « Actualités », dans sa langue :

1. Strapi envoie le webhook `entry.publish` à `/api/newsletter/article-published`
   (header `x-webhook-secret`).
2. Le site relit l'article publié dans Strapi, prépare l'e-mail (couverture, catégorie, extrait,
   bouton « Lire l'article », lien de désinscription Mailjet `[[UNSUB_LINK_FR]]`) et crée une
   **campagne Mailjet** sur la liste « Actualités » filtrée par le segment
   `Celtic Edge — langue fr` (`langue="fr"`), puis l'**envoie immédiatement**.
3. Chaque langue publiée a sa campagne : publier la version anglaise annonce aux abonnés `en`.

Garde-fous (l'article est publié normalement dans tous les cas) :

| Situation                                              | Résultat                                                                                      |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| Case **announceToSubscribers** décochée sur l'article  | Pas d'annonce                                                                                 |
| Date de l'article de plus de 7 jours (`MAX_AGE_DAYS`)  | Pas d'annonce (correction d'un ancien article)                                                |
| Article déjà annoncé dans cette langue (republication) | Pas d'annonce (marqueur `[article:<id>:<langue>]` dans le titre Mailjet)                      |
| Échec Mailjet                                          | Brouillon renommé `[échec] …`, erreur 500 dans les logs ; republier l'article relance l'envoi |
| `MAILJET_SANDBOX=true`                                 | Campagne créée en brouillon, non envoyée                                                      |
| Pas de clés Mailjet (dev)                              | E-mail affiché dans la console (`[mail:journal]`)                                             |

Les segments de langue sont créés automatiquement au premier envoi. Pour publier sans annoncer
(article de test, simple correction), **décocher la case avant de publier**.
L'image de couverture est servie par Strapi : `STRAPI_ADMIN_URL` doit être son URL publique.
Statistiques (ouvertures, clics, désinscriptions) : Mailjet → _Campagnes_.

Code : `src/lib/newsletter/announce.ts`, route `src/app/api/newsletter/article-published/route.ts`,
gabarit `articleAnnouncementMail` dans `src/lib/mail/templates.ts`.

## Mise en place

1. **Compte Mailjet** → _Account settings_ → _Sender domains & addresses_ : ajouter le domaine
   `celticedge.fr` et déclarer dans le DNS les enregistrements **SPF** et **DKIM** fournis, puis un
   enregistrement **DMARC** (ex. `v=DMARC1; p=none; rua=mailto:dmarc@celticedge.fr`, à durcir
   ensuite en `quarantine`). Sans cela, Gmail et Yahoo rejettent ou classent en spam.
2. **Clés API** → _Account settings_ → _API Key Management_ : copier la clé et la clé secrète dans
   `frontend/.env.local` (`MAILJET_API_KEY`, `MAILJET_SECRET_KEY`).
3. Créer les listes et la propriété `langue` :

   ```bash
   pnpm --filter frontend mailjet:setup
   ```

   Le script est idempotent et affiche les lignes à copier (`MAILJET_LIST_OFFERS_ID`,
   `MAILJET_LIST_NEWS_ID`, et un `NEWSLETTER_TOKEN_SECRET` généré s'il manque).

4. Renseigner l'expéditeur et la boîte du studio (voir variables ci-dessous), relancer le site.
5. Annonce des articles : définir `NEWSLETTER_WEBHOOK_SECRET` (valeur aléatoire, ex.
   `openssl rand -base64 32`), puis dans Strapi → **Settings → Webhooks → Create new webhook** :
   - URL : `https://<site>/api/newsletter/article-published`
   - Header : `x-webhook-secret` = la même valeur
   - Events : **Entry → Publish** uniquement

### Variables (`frontend/.env.local`, et environnement du serveur en production)

| Variable                    | Rôle                                                                 | Défaut                  |
| --------------------------- | -------------------------------------------------------------------- | ----------------------- |
| `MAILJET_API_KEY`           | Clé API Mailjet                                                      | —                       |
| `MAILJET_SECRET_KEY`        | Clé secrète Mailjet                                                  | —                       |
| `MAIL_FROM_EMAIL`           | Expéditeur (adresse du domaine validé dans Mailjet)                  | `bonjour@celticedge.fr` |
| `MAIL_FROM_NAME`            | Nom de l'expéditeur                                                  | `Celtic Edge`           |
| `MAIL_STUDIO_TO`            | Boîte qui reçoit les messages de contact et les projets              | `bonjour@celticedge.fr` |
| `MAILJET_LIST_OFFERS_ID`    | Liste « Offres »                                                     | —                       |
| `MAILJET_LIST_NEWS_ID`      | Liste « Actualités »                                                 | —                       |
| `NEWSLETTER_TOKEN_SECRET`   | Signature des liens de confirmation (32 caractères min., secret)     | —                       |
| `NEWSLETTER_WEBHOOK_SECRET` | Secret du webhook « article publié » (vide : annonces désactivées)   | —                       |
| `STRAPI_ADMIN_URL`          | URL publique de Strapi (lien « projet soumis », images des annonces) | `STRAPI_URL`            |
| `MAILJET_SANDBOX`           | `true` : Mailjet valide les envois sans les distribuer (tests)       | `false`                 |

Changer `NEWSLETTER_TOKEN_SECRET` invalide les liens de confirmation déjà envoyés (48 h au plus).

## Développement sans compte Mailjet

Sans `MAILJET_API_KEY` / `MAILJET_SECRET_KEY`, en `pnpm dev`, les e-mails ne partent pas : ils sont
affichés dans la console du serveur Next (`[mail:journal]`), lien de confirmation de newsletter
compris. Les formulaires fonctionnent donc localement. En production (`next build` + `start`), des
clés manquantes font échouer les envois (message d'erreur au visiteur, détail dans les logs).

## Sécurité

- Clés API et secrets uniquement côté serveur (Server Actions, routes de confirmation et d'annonce).
- Route d'annonce : secret comparé en temps constant ; elle ne fait que relire un article déjà
  publié dans Strapi (aucun contenu du webhook n'est envoyé tel quel).
- Mailjet permet de restreindre l'usage des clés à certaines IP : y mettre l'IP du serveur du site.
- Expéditeur toujours sur le domaine du studio ; l'adresse du visiteur va dans « Répondre à »
  (jamais en expéditeur : échec DMARC assuré).
- Toute saisie est échappée avant d'entrer dans le HTML d'un e-mail.
- Les accusés de réception ne reprennent **aucun texte libre** (ni nom, ni message) : sinon le
  formulaire pourrait servir à envoyer un contenu arbitraire à une adresse arbitraire depuis le
  domaine du studio. Ils ne mentionnent que le sujet / type choisi dans une liste.
- Anti-abus commun aux formulaires : champ piège + 5 envois / 10 min par IP et par formulaire.
- Politique de confidentialité : mentionner Mailjet comme sous-traitant (envoi des e-mails).
