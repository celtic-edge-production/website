"use client";

import { ChevronDownIcon } from "@/components/brand/icons";
import { usePathname } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { matchPathname } from "@/i18n/match-pathname";
import { cn } from "@/lib/utils";
import { isActivePath, type NavEntry } from "./nav-types";

/**
 * Navigation principale (desktop). Les sous-menus s'ouvrent au survol et au focus clavier
 * en CSS pur (`group-hover`, `group-focus-within`) : aucun JavaScript requis.
 */
export function DesktopNav({ entries, label }: { entries: NavEntry[]; label: string }) {
  // Route interne courante (ex. `/jeux/[slug]`), quelle que soit la langue de l'URL
  const pathname = matchPathname(usePathname())?.pathname ?? "/";

  return (
    <nav aria-label={label} className="hidden items-center gap-7 lg:flex">
      {entries.map((entry) => {
        const active = isActivePath(pathname, entry.match);
        const triggerClass = cn(
          "relative flex items-center gap-1.5 font-display text-[10px] tracking-[0.22em] uppercase transition-colors duration-200",
          active ? "text-teal" : "text-mist hover:text-parchment",
        );

        if (!entry.items) {
          return (
            <Link
              key={entry.label}
              href={entry.href}
              className={triggerClass}
              aria-current={active ? "page" : undefined}
            >
              {entry.label}
            </Link>
          );
        }

        return (
          <div key={entry.label} className="group/drop relative">
            <Link href={entry.href} className={triggerClass} aria-haspopup="true">
              {entry.label}
              <ChevronDownIcon className="transition-transform group-focus-within/drop:rotate-180 group-hover/drop:rotate-180" />
            </Link>
            <div className="pointer-events-none invisible absolute top-full left-0 -translate-y-1 pt-2.5 opacity-0 transition-all duration-200 group-focus-within/drop:pointer-events-auto group-focus-within/drop:visible group-focus-within/drop:translate-y-0 group-focus-within/drop:opacity-100 group-hover/drop:pointer-events-auto group-hover/drop:visible group-hover/drop:translate-y-0 group-hover/drop:opacity-100">
              <ul className="min-w-40 border border-copper/18 bg-surface py-2 chamfer-8">
                {entry.items.map((item) => (
                  <li key={item.label}>
                    {item.separatorBefore && (
                      <div aria-hidden="true" className="mx-4 my-1 h-px bg-copper/12" />
                    )}
                    <Link
                      href={item.href}
                      className="flex items-center px-4 py-2.5 font-display text-[10px] tracking-[0.18em] whitespace-nowrap text-mist uppercase transition-colors hover:bg-teal/5 hover:text-teal"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
