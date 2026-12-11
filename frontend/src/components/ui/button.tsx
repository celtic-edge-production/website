import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Bouton de la charte (API shadcn/ui : `variant`, `size`, `asChild`).
 * Pour un lien stylé en bouton : `<Button asChild><Link href="/jeux">…</Link></Button>`.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-display whitespace-nowrap uppercase transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /** Plein teal — action principale */
        default:
          "border-2 border-teal bg-teal text-ink-deep chamfer-8 hover:border-teal-light hover:bg-teal-light",
        /** Contour cuivre — action secondaire */
        outline:
          "border-2 border-copper/55 text-copper chamfer-8 hover:border-copper hover:bg-copper hover:text-ink-deep",
        /** Texte seul */
        ghost: "text-teal hover:text-teal-light",
        /** Lien texte avec flèche (« Voir tout → ») */
        link: "text-teal hover:text-teal-light",
      },
      size: {
        default: "px-6 py-3 text-[13px] tracking-[0.12em]",
        sm: "px-4 py-2 text-xs tracking-[0.12em]",
        xs: "px-3 py-1.5 text-xs tracking-[0.12em]",
        lg: "px-7 py-3.5 text-xs tracking-[0.14em]",
        inline: "p-0 text-xs tracking-[0.12em]",
        icon: "size-8 p-0",
      },
    },
    compoundVariants: [{ variant: "link", className: "p-0 text-xs tracking-[0.12em]" }],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? "default"}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
