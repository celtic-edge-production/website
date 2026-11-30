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
