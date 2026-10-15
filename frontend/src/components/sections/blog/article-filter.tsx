"use client";

import { useState } from "react";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";

export interface FilterableItem {
  key: string;
  category: string;
  /** Slug du jeu lié (sous-filtre des devlogs) */
  game: string | null;
  /** Carte rendue côté serveur */
  node: React.ReactNode;
}

interface Option {
  value: string;
  label: string;
}

const ALL = "all";
/** Catégorie qui affiche le sous-filtre par jeu */
const DEVLOG = "devlog";

/** Puce de filtre : bouton plein si actif, contour sinon (maquette « CBtn »). */
function FilterButton({
  active,
  size,
  ...props
}: React.ComponentProps<typeof Button> & { active: boolean }) {
  return (
    <Button
      type="button"
      aria-pressed={active}
      variant={active ? "default" : "outline"}
      size={size}
      {...props}
    />
  );
}

/**
 * Grille d'articles filtrable par catégorie, puis par jeu pour les devlogs.
 * Tous les articles sont dans le HTML (SEO) ; les filtres sont une amélioration progressive,
 * masqués quand JavaScript est désactivé.
 */
export function ArticleFilter({
  categories,
  games,
  items,
  labels,
}: {
  categories: Option[];
  /** Jeux ayant au moins un devlog */
  games: Option[];
  items: FilterableItem[];
  labels: { all: string; empty: string; filter: string; project: string; filterProject: string };
}) {
  const [category, setCategory] = useState(ALL);
  const [game, setGame] = useState(ALL);

  const visible = items.filter((item) => {
    if (category !== ALL && item.category !== category) return false;
    if (category === DEVLOG && game !== ALL) return item.game === game;
    return true;
  });

  const selectCategory = (value: string) => {
    setCategory(value);
    if (value !== DEVLOG) setGame(ALL);
  };

  return (
    <>
      <div
        role="group"
        aria-label={labels.filter}
        className="mb-12 flex flex-wrap gap-2 [@media(scripting:none)]:hidden"
      >
        {[{ value: ALL, label: labels.all }, ...categories].map((cat) => (
          <FilterButton
            key={cat.value}
            active={category === cat.value}
            size="sm"
            onClick={() => selectCategory(cat.value)}
          >
            {cat.label}
          </FilterButton>
        ))}
      </div>

      {category === DEVLOG && games.length > 0 && (
        <div
          role="group"
          aria-label={labels.filterProject}
          className="-mt-7 mb-12 flex flex-wrap items-center gap-2"
        >
          <span
            aria-hidden="true"
            className="mr-2 font-display text-[9px] tracking-[0.22em] text-mist/45 uppercase"
          >
            {labels.project}
          </span>
          {[{ value: ALL, label: labels.all }, ...games].map((option) => (
            <FilterButton
              key={option.value}
              active={game === option.value}
              size="xs"
              onClick={() => setGame(option.value)}
            >
              {option.label}
            </FilterButton>
          ))}
        </div>
      )}

      {visible.length > 0 ? (
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {visible.map((item, i) => (
            <Reveal as="li" key={item.key} delay={i * 0.07} className="h-full">
              {item.node}
            </Reveal>
          ))}
        </ul>
      ) : (
        <p
          className="py-24 text-center font-display text-[10px] tracking-[0.3em] text-mist/35 uppercase"
          role="status"
        >
          {labels.empty}
        </p>
      )}
    </>
  );
}
