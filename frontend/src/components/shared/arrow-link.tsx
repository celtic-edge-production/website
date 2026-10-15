import { ArrowRightIcon } from "@/components/brand/icons";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Lien texte en capitales suivi d'une flèche (« Voir toutes nos créations → »). */
export function ArrowLink({ className, children, ...props }: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "inline-flex shrink-0 items-center gap-2 font-display text-[10px] tracking-[0.2em] text-teal uppercase transition-colors hover:text-teal-light",
        className,
      )}
      {...props}
    >
      {children}
      <ArrowRightIcon />
    </Link>
  );
}
