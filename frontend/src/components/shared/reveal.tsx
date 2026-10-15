"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Apparition en fondu au défilement.
 * Le masquage initial est fait en CSS uniquement si JS est actif (`@media (scripting: enabled)`,
 * voir globals.css) : sans JavaScript le contenu est visible immédiatement.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as: Comp = "div",
}: {
  children: React.ReactNode;
  /** Délai en secondes */
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section";
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.setAttribute("data-revealed", "");
          observer.disconnect();
        }
      },
      { threshold: 0.07 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Comp
      ref={ref as React.Ref<HTMLDivElement & HTMLLIElement>}
      data-reveal=""
      className={cn(className)}
      style={delay ? ({ "--reveal-delay": `${delay}s` } as React.CSSProperties) : undefined}
    >
      {children}
    </Comp>
  );
}
