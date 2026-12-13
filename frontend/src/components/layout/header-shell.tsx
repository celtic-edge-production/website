"use client";

import { useEffect, useState } from "react";

/**
 * Conteneur du header : devient opaque (flou + bordure) après un léger défilement.
 * Sans JavaScript, le header reste transparent, ce qui est le rendu de haut de page.
 * Il prend aussi ce fond quand un sous-menu est ouvert, pour que le tiroir n'y soit pas seul.
 */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled || undefined}
      className="fixed inset-x-0 top-0 z-50 border-b border-transparent transition-all duration-300 has-[[data-drop]:hover,[data-drop]:focus-within]:border-copper/13 has-[[data-drop]:hover,[data-drop]:focus-within]:bg-ink/97 data-scrolled:border-copper/13 data-scrolled:bg-ink/92 data-scrolled:backdrop-blur-[18px]"
    >
      {children}
    </header>
  );
}
