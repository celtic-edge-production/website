import { cn } from "@/lib/utils";

const chamfers = {
  6: "chamfer-6",
  8: "chamfer-8",
  10: "chamfer-10",
  12: "chamfer-12",
} as const;

/** Surface biseautée (cartes, encarts latéraux, notes). */
export function Panel({
  as: Comp = "div",
  chamfer = 10,
  className,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  as?: "div" | "aside" | "section" | "article" | "li";
  chamfer?: keyof typeof chamfers;
}) {
  return (
    <Comp
      className={cn(chamfers[chamfer], "border border-copper/16 bg-surface", className)}
      {...props}
    />
  );
}

/** Titre d'encart (« COORDONNÉES », « LE PROCESSUS »…). */
export function PanelTitle({
  as: Heading = "h3",
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & { as?: "h2" | "h3" | "p" }) {
  return (
    <Heading
      className={cn(
        "mb-4 font-display text-[10px] tracking-[0.22em] text-copper uppercase",
        className,
      )}
      {...props}
    />
  );
}
