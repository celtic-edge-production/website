import { Blade } from "@/components/brand/blade";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { SectionHeading } from "./section-heading";
import { StatusSigil } from "./status-sigil";

export type StatusKind = "forbidden" | "not-found" | "server-error" | "maintenance";

export interface StatusTexts {
  eyebrow: string;
  title: string;
  description: string;
  detail: string;
}

export interface StatusCommonTexts {
  system: string;
  home: string;
  contact: string;
  games: string;
  reference: string;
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
  const code = codes[kind];

  return (
    <section className="relative min-h-[80vh] overflow-hidden bg-ink pt-32 pb-20 md:pt-40 md:pb-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_55%_at_72%_45%,rgb(79_168_154/0.07),transparent_70%),radial-gradient(ellipse_38%_42%_at_20%_65%,rgb(184_112_63/0.06),transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[46%] h-px bg-gradient-to-r from-transparent via-copper/15 to-transparent"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <div>
          <div className="mb-7 flex items-center gap-3">
            <Blade size={12} />
            <span className="eyebrow tracking-[0.34em] text-copper">{common.system}</span>
          </div>

          <p
            aria-hidden="true"
            className="font-display text-7xl leading-none text-teal/16 sm:text-8xl md:text-9xl"
          >
            {code}
          </p>
          <div className="-mt-2 sm:-mt-4">
            <SectionHeading as="h1" eyebrow={texts.eyebrow} title={texts.title} size="compact" />
          </div>
          <p className="mt-6 max-w-xl text-sm leading-relaxed text-mist sm:text-base">
            {texts.description}
          </p>
          <p className="mt-3 max-w-lg text-xs leading-relaxed text-mist/55">{texts.detail}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {action ?? (
              <Button asChild className="w-full sm:w-auto">
                <Link href="/">{common.home}</Link>
              </Button>
            )}
            <Button asChild variant="outline" className="w-full sm:w-auto">
              {kind === "not-found" ? (
                <Link href="/jeux">{common.games}</Link>
              ) : (
                <Link href="/contact">{common.contact}</Link>
              )}
            </Button>
          </div>

          <div className="mt-10 flex items-center gap-4 border-t border-copper/10 pt-5">
            <span aria-hidden="true" className="size-2 rotate-45 bg-teal/55" />
            <p className="font-display text-[8px] tracking-[0.22em] text-mist/35 uppercase">
              {common.reference} {code} · CE-{kind.toUpperCase()}
            </p>
          </div>
        </div>

        <StatusSigil kind={kind} code={code} />
      </div>
    </section>
  );
}
