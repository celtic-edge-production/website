import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/**
 * Proxy (ex-middleware) : redirige `/` et les URLs sans préfixe vers la bonne locale
 * (cookie, puis Accept-Language, puis defaultLocale). Les pages restent 100 % statiques.
 */
export default createMiddleware(routing);

export const config = {
  // Exclut l'API, les fichiers internes Next et tout fichier avec extension (robots.txt, sitemap.xml, images…)
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
