import { cn } from "@/lib/utils";

/** Petit losange cuivre utilisé au centre des séparateurs. */
export function DiamondMark() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <polygon
        points="5,0.5 9.5,5 5,9.5 0.5,5"
        className="fill-copper/20 stroke-copper"
        strokeWidth="0.75"
      />
    </svg>
  );
}

/** Séparateur horizontal : deux filets dégradés et un losange central. */
export function LineDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-4", className)} role="separator">
      <div className="h-px flex-1 bg-linear-to-r from-transparent to-copper/30" />
      <DiamondMark />
      <div className="h-px flex-1 bg-linear-to-l from-transparent to-copper/30" />
    </div>
  );
}

/** Grand emblème géométrique (section « Qui sommes-nous ? »). */
export function Emblem({ className }: { className?: string }) {
  return (
    <svg
      width="280"
      height="280"
      viewBox="0 0 280 280"
      fill="none"
      aria-hidden="true"
      className={cn("opacity-70", className)}
    >
      <circle cx="140" cy="140" r="130" className="stroke-teal" strokeWidth="0.5" />
      <circle cx="140" cy="140" r="100" className="stroke-teal" strokeWidth="0.75" />
      <circle cx="140" cy="140" r="70" className="stroke-copper" strokeWidth="0.5" />
      <circle cx="140" cy="140" r="40" className="stroke-teal" strokeWidth="0.75" />
      <polygon points="140,10 270,140 140,270 10,140" className="stroke-teal" strokeWidth="0.75" />
      <polygon points="140,50 230,140 140,230 50,140" className="stroke-copper" strokeWidth="0.5" />
      <line x1="140" y1="10" x2="140" y2="270" className="stroke-copper" strokeWidth="0.5" />
      <line x1="10" y1="140" x2="270" y2="140" className="stroke-copper" strokeWidth="0.5" />
      <polygon
        points="140,100 168,140 140,180 112,140"
        className="fill-teal/8 stroke-teal"
        strokeWidth="1"
      />
      <polygon points="140,115 155,140 140,165 125,140" className="fill-copper" opacity="0.25" />
    </svg>
  );
}

/** Petit sceau décoratif (coin de l'image « L'histoire du nom »). */
export function Seal() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="14" className="stroke-copper" strokeWidth="0.75" />
      <polygon points="16,2 30,16 16,30 2,16" className="stroke-teal" strokeWidth="0.75" />
      <circle cx="16" cy="16" r="4" className="fill-copper" opacity="0.3" />
    </svg>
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
