import type { routing } from "./routing";
import type messages from "../../messages/fr.json";

// Typage strict des clés de traduction et des locales (next-intl).
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
