/** Petits validateurs partagés par les contrôleurs personnalisés. */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmail(value: string): boolean {
  return value.length <= 200 && EMAIL_PATTERN.test(value);
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Accepte true/"true"/"on"/"1" (cases à cocher HTML, JSON). */
export function asBoolean(value: unknown): boolean {
  return value === true || value === 'true' || value === 'on' || value === '1';
}

export function asEnum<T extends string, F>(
  value: unknown,
  allowed: readonly T[],
  fallback: F
): T | F {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}
