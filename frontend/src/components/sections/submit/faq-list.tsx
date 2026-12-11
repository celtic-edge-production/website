"use client";

import { useState, type ReactNode } from "react";
import { PlusMinusIcon, SearchIcon } from "@/components/brand/icons";
import { Chip } from "@/components/ui/chip";
import type { FaqCategory } from "@/content";

export interface FaqListItem {
  id: string;
  category: FaqCategory;
  question: string;
  /** Question + réponse en texte brut, en minuscules */
  searchText: string;
  /** Réponse déjà rendue (Markdown) par le composant serveur */
  answer: ReactNode;
}

/**
 * Liste de questions en accordéon `<details name="faq">` : ouverture exclusive gérée
 * nativement par le navigateur, réponses présentes dans le HTML (SEO, sans JS).
 * Recherche et filtres par catégorie = amélioration progressive.
 */
export function FaqList({
  items,
  categories,
  labels,
}: {
  items: FaqListItem[];
  categories: { value: string; label: string }[];
  labels: { all: string; search: string; empty: string; reset: string; filter: string };
}) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const filtered = items.filter(
    (item) =>
      (category === "all" || item.category === category) && (!q || item.searchText.includes(q)),
  );

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row [@media(scripting:none)]:hidden">
        <div className="relative max-w-sm flex-1">
          <label htmlFor="faq-search" className="sr-only">
            {labels.search}
          </label>
          <input
            id="faq-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.search}
            className="peer w-full border-2 border-input bg-ink py-2.5 pr-4 pl-9 text-sm text-parchment chamfer-6 outline-none placeholder:text-mist/30 focus:border-teal"
          />
          {/* Après le champ pour suivre son focus (`peer`), comme la bordure */}
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-copper/70 transition-colors peer-focus:text-teal" />
        </div>
        <div role="group" aria-label={labels.filter} className="flex flex-wrap gap-2">
          {[{ value: "all", label: labels.all }, ...categories].map((cat) => (
            <Chip
              key={cat.value}
              active={category === cat.value}
              onClick={() => setCategory(cat.value)}
              className="px-3.5 text-xs tracking-[0.2em] chamfer-5"
            >
              {cat.label}
            </Chip>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="max-w-3xl space-y-2.5">
          {filtered.map((item, i) => (
            <details
              key={item.id}
              name="faq"
              open={i === 0 ? true : undefined}
              className="group border-2 border-copper/14 bg-surface/50 transition-all duration-200 chamfer-8 open:border-copper/32 open:bg-surface"
            >
              <summary className="flex w-full cursor-pointer list-none items-start justify-between gap-5 px-5 py-4 text-left [&::-webkit-details-marker]:hidden">
                <h3 className="font-display text-sm leading-snug text-mist transition-colors group-open:text-parchment group-hover:text-parchment">
                  {item.question}
                </h3>
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-6 shrink-0 items-center justify-center border-2 border-copper/22 text-mist/45 transition-all duration-200 chamfer-4 group-open:border-copper/55 group-open:bg-copper/12 group-open:text-copper"
                >
                  <PlusMinusIcon open={false} className="group-open:hidden" />
                  <PlusMinusIcon open className="hidden group-open:block" />
                </span>
              </summary>
              <div className="px-5 pb-5">
                <div className="mb-4 h-px w-full bg-copper/12" />
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      ) : (
        <div className="max-w-3xl py-14 text-center" role="status">
          <p className="font-display text-xs tracking-[0.28em] text-mist/30 uppercase">
            {labels.empty}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="mt-4 font-display text-xs tracking-[0.18em] text-teal/60 uppercase transition-colors hover:text-teal"
          >
            {labels.reset}
          </button>
        </div>
      )}
    </>
  );
}
