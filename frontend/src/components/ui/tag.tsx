import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Étiquette (statut d'un jeu, catégorie d'article…). */
const tagVariants = cva(
  "inline-block border px-2.5 py-[3px] font-display text-[9px] tracking-[0.18em] uppercase chamfer-4",
  {
    variants: {
      tone: {
        teal: "border-teal/40 bg-teal/10 text-teal",
        copper: "border-copper/40 bg-copper/10 text-copper",
        muted: "border-mist/25 bg-mist/5 text-mist",
        green: "border-teal/35 bg-teal/8 text-teal",
      },
    },
    defaultVariants: { tone: "teal" },
  },
);

export type TagTone = NonNullable<VariantProps<typeof tagVariants>["tone"]>;

export function Tag({
  tone,
  className,
  children,
}: VariantProps<typeof tagVariants> & { className?: string; children: React.ReactNode }) {
  return <span className={cn(tagVariants({ tone }), className)}>{children}</span>;
}

/** Mot-clé discret (genres d'un jeu). */
export function Keyword({ children }: { children: React.ReactNode }) {
  return (
    <span className="border border-mist/15 px-2 py-0.5 font-display text-[9px] tracking-[0.15em] text-mist/50 uppercase chamfer-3">
      {children}
    </span>
  );
}
