import "server-only";

/**
 * Limiteur de débit en mémoire (fenêtre glissante simple), par clé (IP + formulaire).
 * Suffisant pour une instance unique ; avec plusieurs instances, passer sur Redis/Upstash.
 */
const hits = new Map<string, number[]>();

export function isRateLimited(key: string, { max, windowMs }: { max: number; windowMs: number }) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);

  // Nettoyage opportuniste pour éviter que la Map ne grossisse indéfiniment
  if (hits.size > 10_000) {
    for (const [k, times] of hits) if (times.every((t) => now - t >= windowMs)) hits.delete(k);
  }
  return recent.length > max;
}
