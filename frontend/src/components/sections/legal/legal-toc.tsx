"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Sommaire collant : liens d'ancre (sans JS) + section active surlignée (avec JS). */
export function LegalToc({
  sections,
  label,
}: {
  sections: { id: string; title: string }[];
  label: string;
}) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActiveId(entry.target.id);
      },
      { rootMargin: "-10% 0px -60% 0px" },
    );
    for (const { id } of sections) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav aria-label={label} className="space-y-0.5">
      {sections.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          aria-current={activeId === s.id ? "location" : undefined}
          className={cn(
            "block border-l py-2 pl-3 text-xs leading-snug transition-all duration-200",
            activeId === s.id
              ? "border-teal text-teal"
              : "border-copper/18 text-mist/50 hover:text-mist",
          )}
        >
          {s.title}
        </a>
      ))}
    </nav>
  );
}
