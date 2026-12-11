"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "@/components/brand/icons";
import { Button } from "@/components/ui/button";
import type { GalleryItem } from "@/content";
import { cn } from "@/lib/utils";

/** Lien vers le média (sans JavaScript) : URL publique, pas l'adresse interne de Strapi. */
function itemHref(item: GalleryItem) {
  if (item.type === "embed") return item.url;
  if (item.type === "video") return item.src;
  return item.href ?? (typeof item.src === "string" ? item.src : item.src.src);
}

function PlayBadge() {
  return (
    <span className="absolute inset-0 flex items-center justify-center">
      <span className="flex size-10 items-center justify-center rounded-full bg-ink/75">
        <span className="ml-1 border-y-[7px] border-l-[11px] border-y-transparent border-l-parchment" />
      </span>
    </span>
  );
}

/** Miniature d'un élément : capture, image de la vidéo ou vignette YouTube. */
function Thumbnail({ item, sizes }: { item: GalleryItem; sizes: string }) {
  return (
    <>
      {item.type === "image" && (
        <Image src={item.src} alt="" fill sizes={sizes} className="object-cover" />
      )}
      {item.type === "video" && (
        // `#t=1` : affiche une image de la vidéo en guise de miniature
        <video
          src={`${item.src}#t=1`}
          muted
          preload="metadata"
          tabIndex={-1}
          className="size-full object-cover"
        />
      )}
      {item.type === "embed" && item.thumbnail && (
        <Image src={item.thumbnail} alt="" fill unoptimized className="object-cover" />
      )}
      {item.type !== "image" && <PlayBadge />}
    </>
  );
}

/**
 * Galerie : une rangée de miniatures (vidéos puis captures). Un clic ouvre l'élément en plein
 * écran (`<dialog>` natif), avec la rangée en dessous et les flèches du clavier pour naviguer.
 * Sans JavaScript, chaque miniature reste un lien vers le média.
 */
export function Gallery({
  items,
  labels,
}: {
  items: GalleryItem[];
  labels: { open: string; close: string; viewer: string; video: string };
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? null : items[index];
  const count = items.length;
  const stripRef = useRef<HTMLUListElement>(null);

  // Plein écran : la rangée suit l’élément affiché, même hors de vue (navigation au clavier)
  useEffect(() => {
    if (index === null) return;
    stripRef.current?.children[index]?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [index]);

  const label = (item: GalleryItem) =>
    `${item.type === "image" ? labels.open : labels.video} : ${item.alt}`;

  const open = (i: number) => (event: React.MouseEvent) => {
    event.preventDefault();
    setIndex(i);
    dialogRef.current?.showModal();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (index === null || count < 2) return;
    if (event.key === "ArrowLeft") setIndex((index - 1 + count) % count);
    if (event.key === "ArrowRight") setIndex((index + 1) % count);
  };

  return (
    <>
      <ul className="flex snap-x gap-3 overflow-x-auto">
        {items.map((item, i) => (
          <li
            key={itemHref(item)}
            // Au-delà de 4 (2 sur tablette), la suivante dépasse pour montrer qu’on peut défiler
            className={cn(
              "w-[70%] shrink-0 snap-start",
              count > 2 ? "sm:w-[calc((100%-1.5rem)/2.3)]" : "sm:w-[calc((100%-0.75rem)/2)]",
              count > 4 ? "lg:w-[calc((100%-3rem)/4.3)]" : "lg:w-[calc((100%-2.25rem)/4)]",
            )}
          >
            <a
              href={itemHref(item)}
              onClick={open(i)}
              aria-label={label(item)}
              className="group relative block aspect-video w-full overflow-hidden bg-surface chamfer-6"
            >
              <span className="absolute inset-0 brightness-70 saturate-65 transition duration-500 group-hover:scale-105 group-hover:brightness-100 group-hover:saturate-100">
                <Thumbnail item={item} sizes="(min-width: 1024px) 25vw, 70vw" />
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
        // Clic sur le fond (hors média et boutons) : fermeture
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

        {current && (
          <div className="flex w-full max-w-5xl flex-col gap-4 pt-10">
            {/* La hauteur disponible limite la largeur, pour que la rangée reste à l'écran */}
            <div className="relative mx-auto aspect-video w-full max-w-[calc((100dvh-14rem)*16/9)]">
              {current.type === "image" && (
                <Image
                  key={itemHref(current)}
                  src={current.src}
                  alt={current.alt}
                  fill
                  sizes="(min-width: 1024px) 1024px, 100vw"
                  className="object-contain"
                />
              )}
              {current.type === "video" && (
                <video
                  key={current.src}
                  src={current.src}
                  controls
                  autoPlay
                  playsInline
                  aria-label={current.alt}
                  className="size-full object-contain"
                />
              )}
              {current.type === "embed" && (
                <iframe
                  key={current.embedUrl}
                  src={current.embedUrl}
                  title={`${labels.video} : ${current.alt}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                  // Sans référent, YouTube refuse la lecture intégrée (erreur 153)
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="size-full"
                />
              )}
            </div>

            {count > 1 && (
              <ul ref={stripRef} className="mx-auto flex max-w-full gap-2 overflow-x-auto">
                {items.map((item, i) => (
                  <li key={itemHref(item)} className="w-20 shrink-0 sm:w-28">
                    <button
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={label(item)}
                      aria-current={i === index ? "true" : undefined}
                      className={cn(
                        "relative block aspect-video w-full cursor-pointer overflow-hidden border-2 bg-surface transition",
                        i === index
                          ? "border-teal"
                          : "border-transparent opacity-50 hover:opacity-100",
                      )}
                    >
                      <Thumbnail item={item} sizes="112px" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
