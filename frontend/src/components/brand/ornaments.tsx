import { cn } from "@/lib/utils";

/** Séparateur horizontal : tresse celtique répétée, estompée aux extrémités. */
export function LineDivider({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "h-6 bg-[url(/celtic-knot.svg)] [mask-image:linear-gradient(90deg,transparent,black_20%,black_80%,transparent)] bg-[length:auto_100%] bg-center bg-repeat-x opacity-70",
        className,
      )}
      role="separator"
    />
  );
}

/** Séparateur discret entre deux sections d'une page : simple filet cuivre. */
export function SectionRule({ className }: { className?: string }) {
  return <div className={cn("h-px bg-copper/15", className)} role="separator" />;
}

/** Puce de liste : nœud bouclier celtique. Placer `mt-*` pour le centrer sur la première ligne. */
export function KnotBullet({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block size-[1.125rem] shrink-0 bg-copper [mask:url(/shield-knot.svg)_center/contain_no-repeat]",
        className,
      )}
    />
  );
}

/** Voile de grain argentique appliqué sur tout le site. */
export function FilmGrain() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 opacity-[0.022] mix-blend-overlay"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='250' height='250'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='250' height='250' filter='url(%23n)'/%3E%3C/svg%3E")`,
      }}
    />
  );
}
