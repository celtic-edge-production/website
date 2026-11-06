"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { CloseIcon, ExpandIcon, NextIcon, PreviousIcon } from "@/components/brand/icons";
import { Button } from "@/components/ui/button";
import type { ImageAsset } from "@/content";

export type GalleryImage = ImageAsset;

/** Lien vers l'image en grand (sans JavaScript) : URL publique, pas l'adresse interne de Strapi. */
const imageHref = (image: GalleryImage) =>
  image.href ?? (typeof image.src === "string" ? image.src : image.src.src);

/**
 * Galerie avec visionneuse plein écran (`<dialog>` natif : focus piégé, Échap et fond gérés par
 * le navigateur). Navigation précédente / suivante aux boutons et aux flèches du clavier.
 * Sans JavaScript, chaque vignette reste un lien vers l'image en grand.
 */
export function Gallery({
  images,
  labels,
}: {
  images: GalleryImage[];
  labels: { open: string; close: string; previous: string; next: string; viewer: string };
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? null : images[index];
  const count = images.length;

  const open = (i: number) => (event: React.MouseEvent) => {
    event.preventDefault();
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const go = (step: 1 | -1) => setIndex((i) => (i === null ? 0 : (i + step + count) % count));

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (count < 2) return;
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  };

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {images.map((image, i) => (
          <li key={imageHref(image)}>
            <a
              href={imageHref(image)}
              onClick={open(i)}
              aria-label={`${labels.open} : ${image.alt}`}
              className="group relative block aspect-video w-full overflow-hidden bg-ink chamfer-6"
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover brightness-60 saturate-50 transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-teal/0 transition-colors duration-300 group-hover:bg-teal/5">
                <ExpandIcon className="text-parchment opacity-0 transition-opacity group-hover:opacity-100" />
              </span>
            </a>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={labels.viewer}
        onClose={() => setIndex(null)}
        onKeyDown={onKeyDown}
        // Clic sur le fond (hors image et boutons) : fermeture
        onClick={(e) => e.target === dialogRef.current && dialogRef.current.close()}
        className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none items-center justify-center bg-ink/95 p-4 backdrop-blur-sm backdrop:bg-transparent open:flex"
      >
        <form method="dialog" className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <Button
            variant="ghost"
            className="gap-2 px-3 py-2 text-parchment/65 hover:text-parchment"
          >
            <CloseIcon />
            {labels.close}
          </Button>
        </form>

        {current && index !== null && (
          <div className="flex w-full max-w-6xl flex-col items-center gap-4 pt-10">
            <Image
              key={imageHref(current)}
              src={current.src}
              alt={current.alt}
              width={current.width ?? 1600}
              height={current.height ?? 900}
              sizes="(min-width: 1152px) 1152px, 100vw"
              className="h-auto max-h-[72vh] w-auto max-w-full object-contain brightness-80 saturate-65 chamfer-8"
            />
            {count > 1 && (
              <div className="flex w-full max-w-xl items-center justify-between gap-3">
                <Button variant="ghost" size="xs" className="px-2 py-2" onClick={() => go(-1)}>
                  <PreviousIcon />
                  {labels.previous}
                </Button>
                <span
                  aria-live="polite"
                  className="font-display text-[9px] tracking-[0.2em] text-mist/50"
                >
                  {index + 1} / {count}
                </span>
                <Button variant="ghost" size="xs" className="px-2 py-2" onClick={() => go(1)}>
                  {labels.next}
                  <NextIcon />
                </Button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
