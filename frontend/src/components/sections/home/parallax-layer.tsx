"use client";

import { useEffect, useRef } from "react";

/** Calque d'arrière-plan en léger parallaxe (désactivé si l'utilisateur réduit les animations). */
export function ParallaxLayer({
  children,
  factor = 0.28,
}: {
  children: React.ReactNode;
  factor?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.transform = `translateY(${window.scrollY * factor}px) scale(1.12)`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [factor]);

  return (
    <div ref={ref} className="absolute inset-0 scale-[1.12] will-change-transform">
      {children}
    </div>
  );
}
