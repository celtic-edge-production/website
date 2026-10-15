/** Emblème de la marque (losange-lame). */
export function Blade({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <polygon points="12,2 22,10 12,22 2,10" className="stroke-teal" strokeWidth="1" />
      <line x1="12" y1="2" x2="12" y2="22" className="stroke-copper" strokeWidth="0.75" />
      <polygon points="12,7 16,10 12,13.5 8,10" className="fill-copper" opacity="0.45" />
    </svg>
  );
}
