import * as React from "react";
import { cn } from "@/lib/utils";

/** Puce de filtre (catégories du blog, de la FAQ). `aria-pressed` porte l'état actif. */
export function Chip({
  active,
  className,
  ...props
}: React.ComponentProps<"button"> & { active: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "border-2 px-4 py-2 font-display text-xs tracking-[0.22em] whitespace-nowrap uppercase transition-all duration-200 chamfer-6",
        active
          ? "border-teal/60 bg-teal/12 text-teal"
          : "border-copper/18 text-mist/55 hover:border-copper hover:bg-copper hover:text-ink-deep",
        className,
      )}
      {...props}
    />
  );
}
