import { cn } from "@/lib/utils";

/** Sur-titre cuivre encadré de deux filets (« — À PROPOS — »). */
export function Eyebrow({
  children,
  center = false,
  className,
}: {
  children: React.ReactNode;
  center?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", center && "justify-center", className)}>
      <span aria-hidden="true" className="block h-px w-5 bg-copper/50" />
      <span className="eyebrow text-copper">{children}</span>
      <span aria-hidden="true" className="block h-px w-5 bg-copper/50" />
    </div>
  );
}

/**
 * Titre de section : sur-titre, titre, sous-titre.
 * `as` permet de garder une hiérarchie de titres correcte (h1 sur les bannières, h2 ailleurs).
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  center = false,
  size = "default",
  as: Heading = "h2",
  className,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  center?: boolean;
  size?: "default" | "compact";
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <div className={cn(center && "text-center", className)}>
      {eyebrow && (
        <Eyebrow center={center} className="mb-3">
          {eyebrow}
        </Eyebrow>
      )}
      <Heading
        className={cn(
          "font-display leading-tight text-parchment",
          size === "compact"
            ? "text-2xl sm:text-3xl md:text-[2.6rem]"
            : "text-4xl md:text-[2.6rem]",
        )}
      >
        {title}
      </Heading>
      {description && (
        <p className={cn("mt-3 max-w-lg text-base leading-relaxed text-mist", center && "mx-auto")}>
          {description}
        </p>
      )}
    </div>
  );
}
