import { LineDivider } from "@/components/brand/ornaments";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export type StatusKind = "forbidden" | "not-found" | "server-error" | "maintenance";

export interface StatusTexts {
  title: string;
  description: string;
}

export interface StatusCommonTexts {
  home: string;
  contact: string;
  games: string;
}

const codes: Record<StatusKind, string> = {
  forbidden: "403",
  "not-found": "404",
  "server-error": "500",
  maintenance: "503",
};

/** Rendu pur (utilisable aussi depuis un composant client, ex. `error.tsx`). */
export function StatusPageView({
  kind,
  action,
  texts,
  common,
}: {
  kind: StatusKind;
  action?: React.ReactNode;
  texts: StatusTexts;
  common: StatusCommonTexts;
}) {
  return (
    <section className="flex min-h-[80vh] flex-col items-center justify-center px-5 pt-32 pb-20 text-center sm:px-8">
      <p aria-hidden="true" className="font-display text-8xl leading-none text-copper md:text-9xl">
        {codes[kind]}
      </p>
      <h1 className="mt-6 font-display text-3xl text-parchment md:text-4xl">{texts.title}</h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-mist">{texts.description}</p>

      <div className="mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
        {action ?? (
          <Button asChild>
            <Link href="/">{common.home}</Link>
          </Button>
        )}
        <Button asChild variant="outline">
          {kind === "not-found" ? (
            <Link href="/jeux">{common.games}</Link>
          ) : (
            <Link href="/contact">{common.contact}</Link>
          )}
        </Button>
      </div>

      <LineDivider className="mt-16 w-full max-w-md" />
    </section>
  );
}
