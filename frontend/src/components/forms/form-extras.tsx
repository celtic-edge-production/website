import { useLocale } from "next-intl";

/**
 * Champs techniques communs aux formulaires : langue courante et champ piège anti-robots
 * (invisible pour les humains et les lecteurs d'écran).
 */
export function FormExtras() {
  const locale = useLocale();
  return (
    <>
      <input type="hidden" name="locale" value={locale} />
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
    </>
  );
}

/** Message d'erreur global (serveur indisponible, trop de tentatives…). */
export function FormMessage({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="border-2 border-copper/40 bg-copper/8 px-4 py-3 text-xs text-copper chamfer-6"
    >
      {message}
    </p>
  );
}
