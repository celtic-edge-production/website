"use client";

import { useEffect, useRef } from "react";
import { ChevronDownIcon } from "@/components/brand/icons";
import { Button } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import type { NavEntry } from "./nav-types";

/**
 * Menu mobile basé sur `<details>` : il s'ouvre et se ferme sans JavaScript.
 * Avec JS, il se referme automatiquement à chaque navigation.
 */
export function MobileNav({
  entries,
  labels,
  cta,
  localeSwitcher,
}: {
  entries: NavEntry[];
  labels: { open: string; nav: string };
  cta: { label: string; href: NavEntry["href"] };
  localeSwitcher: React.ReactNode;
}) {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDetailsElement>(null);

  const close = () => {
    menuRef.current?.removeAttribute("open");
    menuRef.current?.querySelectorAll("details[open]").forEach((d) => d.removeAttribute("open"));
  };

  useEffect(close, [pathname]);

  const itemClass =
    "block py-2.5 font-display text-xs tracking-widest text-mist/65 uppercase transition-colors hover:text-teal";
  const rowClass =
    "flex w-full items-center justify-between border-b border-parchment/5 py-3.5 font-display text-[13px] tracking-[0.22em] text-mist uppercase";

  return (
    <details ref={menuRef} className="group/menu lg:hidden">
      <summary
        aria-label={labels.open}
        className="-mr-1 flex cursor-pointer list-none flex-col gap-[5px] p-1.5 [&::-webkit-details-marker]:hidden"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            aria-hidden="true"
            className="block h-px w-5 origin-center bg-parchment transition-all duration-300 group-open/menu:first:translate-y-[6px] group-open/menu:first:rotate-45 group-open/menu:last:-translate-y-[6px] group-open/menu:last:-rotate-45 group-open/menu:[&:nth-child(2)]:scale-x-0 group-open/menu:[&:nth-child(2)]:opacity-0"
          />
        ))}
      </summary>

      <nav
        aria-label={labels.nav}
        // Referme aussi quand le lien mène à la page déjà affichée (le chemin ne change pas)
        onClick={(event) => (event.target as HTMLElement).closest("a") && close()}
        className="absolute inset-x-0 top-16 max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-copper/10 bg-ink/97 backdrop-blur-[20px]"
      >
        <div className="space-y-0.5 px-5 py-4">
          {entries.map((entry) =>
            entry.items ? (
              <details key={entry.label} className="group/sub">
                <summary
                  className={`${rowClass} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}
                >
                  {entry.label}
                  <ChevronDownIcon className="transition-transform group-open/sub:rotate-180" />
                </summary>
                <ul className="space-y-0.5 bg-surface/40 py-1 pl-4">
                  {entry.items.map((item) => (
                    <li key={item.label}>
                      <Link href={item.href} className={itemClass}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            ) : (
              <Link key={entry.label} href={entry.href} className={`${rowClass} hover:text-teal`}>
                {entry.label}
              </Link>
            ),
          )}

          <div className="flex justify-center pt-4">{localeSwitcher}</div>

          <div className="pt-4 pb-2">
            <Button asChild className="w-full">
              <Link href={cta.href}>{cta.label}</Link>
            </Button>
          </div>
        </div>
      </nav>
    </details>
  );
}
