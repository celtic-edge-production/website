import Image from "next/image";
import { Blade } from "@/components/brand/blade";
import type { ImageAsset } from "@/content";
import { cn } from "@/lib/utils";

/**
 * Image de couverture en `fill` (le parent doit être `relative` et dimensionné).
 * Sans image (média Strapi non renseigné) : fond de marque avec l'emblème.
 */
export function CoverImage({
  image,
  sizes,
  priority,
  className,
}: {
  image: ImageAsset | null;
  sizes: string;
  priority?: boolean;
  /** Classes appliquées à l'image (filtres, transition…) */
  className?: string;
}) {
  if (!image) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(ellipse_at_50%_40%,rgb(79_168_154/0.12),var(--color-surface)_70%)]"
      >
        <Blade size={48} className="opacity-40" />
      </div>
    );
  }

  return (
    <Image
      src={image.src}
      alt={image.alt}
      fill
      priority={priority}
      sizes={sizes}
      className={cn("object-cover", className)}
    />
  );
}
