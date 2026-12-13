import { cn } from "@/lib/utils";

/** Largeur de contenu du site (max-w-6xl + marges latérales). */
export function Container({
  as: Comp = "div",
  size = "default",
  className,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "header" | "footer" | "article" | "nav";
  size?: "default" | "narrow" | "prose";
}) {
  return (
    <Comp
      className={cn(
        "mx-auto w-full px-5 sm:px-8",
        size === "default" && "max-w-6xl",
        size === "narrow" && "max-w-4xl",
        size === "prose" && "max-w-3xl",
        className,
      )}
      {...props}
    />
  );
}
