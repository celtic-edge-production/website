import type { SVGProps } from "react";
import type { SocialPlatform } from "@/content/models";

/**
 * Pictogrammes de la charte (traits fins, terminaisons carrées).
 * Tous décoratifs par défaut (`aria-hidden`) : le libellé accessible est porté par le parent.
 */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 12, viewBox, children, ...props }: IconProps & { viewBox: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 12 12" {...props}>
      <path d="M1 6H11M8 3L11 6L8 9" stroke="currentColor" strokeWidth="1" strokeLinecap="square" />
    </Svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 10 10" size={10} {...props}>
      <path d="M6 2L2 5l4 3" stroke="currentColor" strokeWidth="0.8" strokeLinecap="square" />
    </Svg>
  );
}

export function ArrowDownIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 10 10" size={10} {...props}>
      <path
        d="M5 2v6M2 5.5L5 8.5L8 5.5"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="square"
      />
    </Svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 8 6" size={8} height={6} {...props}>
      <path d="M1 1L4 4.5L7 1" stroke="currentColor" strokeWidth="1" strokeLinecap="square" />
    </Svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 8 6" size={8} height={6} {...props}>
      <path d="M1 3L3 5L7 1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square" />
    </Svg>
  );
}

export function PlusMinusIcon({ open, ...props }: IconProps & { open: boolean }) {
  return (
    <Svg viewBox="0 0 10 10" size={10} {...props}>
      <line
        x1="2"
        y1="5"
        x2="8"
        y2="5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="square"
      />
      {!open && (
        <line
          x1="5"
          y1="2"
          x2="5"
          y2="8"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="square"
        />
      )}
    </Svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 14 14" size={14} {...props}>
      <circle cx="5.5" cy="5.5" r="4" stroke="currentColor" strokeWidth="0.9" />
      <line
        x1="8.5"
        y1="8.5"
        x2="13"
        y2="13"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="square"
      />
    </Svg>
  );
}

export function UploadIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 18 18" size={18} {...props}>
      <path
        d="M9 12V4M6 7l3-3 3 3"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="square"
      />
      <path
        d="M3 13v1a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-1"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="square"
      />
    </Svg>
  );
}

export function QuestionIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 16 16" size={16} {...props}>
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="0.85" />
      <path
        d="M6.5 6C6.5 5.17 7.17 4.5 8 4.5s1.5.67 1.5 1.5c0 1-1.5 1.5-1.5 2.5"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinecap="square"
      />
      <circle cx="8" cy="11.5" r="0.65" fill="currentColor" />
    </Svg>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 20 20" size={20} {...props}>
      <circle cx="10" cy="10" r="8.5" stroke="currentColor" strokeWidth="0.75" />
      <line
        x1="10"
        y1="7"
        x2="10"
        y2="13"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="square"
      />
      <circle cx="10" cy="5" r="0.75" fill="currentColor" />
    </Svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 32 32" size={32} {...props}>
      <rect x="5" y="15" width="22" height="14" stroke="currentColor" strokeWidth="0.75" />
      <path d="M10 15V11a6 6 0 0 1 12 0v4" stroke="currentColor" strokeWidth="0.75" />
      <circle cx="16" cy="22" r="2" fill="currentColor" opacity="0.4" />
    </Svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 11 11" size={11} {...props}>
      <path d="M1 1l9 9M10 1l-9 9" stroke="currentColor" strokeWidth="1" />
    </Svg>
  );
}

/** Flèches de la visionneuse (précédente / suivante) */
export function PreviousIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 11 9" size={11} height={9} {...props}>
      <path d="M5 1L1 4.5 5 8M1 4.5h9" stroke="currentColor" strokeWidth="1" />
    </Svg>
  );
}

export function NextIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 11 9" size={11} height={9} {...props}>
      <path d="M6 1l4 3.5L6 8M10 4.5H1" stroke="currentColor" strokeWidth="1" />
    </Svg>
  );
}

export function ExpandIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 20 20" size={20} {...props}>
      <path
        d="M8 3H3v5M17 12v5h-5M12 3h5v5M3 12v5h5"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="square"
      />
    </Svg>
  );
}

export function LinkIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 10 10" size={10} {...props}>
      <path
        d="M4 2H2v6h6V6M6 1h3v3M9 1L5 5"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeLinecap="square"
      />
    </Svg>
  );
}

export function PcIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 20 20" size={20} {...props}>
      <rect x="1" y="2" width="18" height="12" stroke="currentColor" strokeWidth="0.9" />
      <line x1="5" y1="14" x2="5" y2="17" stroke="currentColor" strokeWidth="0.9" />
      <line x1="15" y1="14" x2="15" y2="17" stroke="currentColor" strokeWidth="0.9" />
      <line x1="3" y1="17" x2="17" y2="17" stroke="currentColor" strokeWidth="0.9" />
    </Svg>
  );
}

export function ConsoleIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 20 20" size={20} {...props}>
      <path
        d="M5 6h10a4 4 0 0 1 4 4v1a3 3 0 0 1-5.4 1.8L12.5 11h-5l-1.1 1.8A3 3 0 0 1 1 11v-1a4 4 0 0 1 4-4z"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <path
        d="M5.5 8.5v2M4.5 9.5h2M14 9h.01M15.5 10.5h.01"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="square"
      />
    </Svg>
  );
}

export function MobileIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 20 20" size={20} {...props}>
      <rect x="5.5" y="1.5" width="9" height="17" stroke="currentColor" strokeWidth="0.9" />
      <line x1="9" y1="16" x2="11" y2="16" stroke="currentColor" strokeWidth="0.9" />
    </Svg>
  );
}

// ─── Valeurs du studio ─────────────────────────────────────────────────────

export function CraftIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 36 36" size={36} {...props}>
      <polygon points="18,3 33,18 18,33 3,18" className="stroke-teal" strokeWidth="1" />
      <polygon points="18,9 27,18 18,27 9,18" className="stroke-teal" strokeWidth="0.65" />
      <polygon
        points="18,14 22,18 18,22 14,18"
        className="fill-copper/15 stroke-copper"
        strokeWidth="0.8"
      />
    </Svg>
  );
}

export function IndependenceIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 36 36" size={36} {...props}>
      <circle cx="18" cy="18" r="14" className="stroke-teal" strokeWidth="1" />
      <circle cx="18" cy="18" r="6" className="stroke-teal" strokeWidth="0.65" />
      <path d="M18 4v8M18 24v8M4 18h8M24 18h8" className="stroke-teal" strokeWidth="0.75" />
      <circle cx="18" cy="18" r="2" className="fill-copper" />
    </Svg>
  );
}

export function CuriosityIcon(props: IconProps) {
  return (
    <Svg viewBox="0 0 36 36" size={36} {...props}>
      <circle cx="15" cy="15" r="10" className="stroke-teal" strokeWidth="1" />
      <circle cx="15" cy="15" r="4.5" className="stroke-teal" strokeWidth="0.65" />
      <line
        x1="22"
        y1="22"
        x2="32"
        y2="32"
        className="stroke-copper"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
      <path d="M15 9v3M15 18v3M9 15h3M18 15h3" className="stroke-teal" strokeWidth="0.75" />
    </Svg>
  );
}

// ─── Réseaux sociaux ───────────────────────────────────────────────────────

const socialPaths: Record<Exclude<SocialPlatform, "portfolio">, string> = {
  x: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  bluesky:
    "M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.815 2.736 3.713 3.66 6.383 3.364-.138.022-.276.04-.415.056-3.912.58-7.387 2.005-2.83 7.078 5.013 5.19 6.87-1.113 7.823-4.308.953 3.195 2.05 9.271 7.733 4.308 4.267-4.308 1.172-6.498-2.74-7.078a8.741 8.741 0 0 1-.415-.056c2.67.297 5.568-.628 6.383-3.364.246-.828.624-5.79.624-6.478 0-.69-.139-1.861-.902-2.204-.659-.299-1.664-.62-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8z",
  instagram:
    "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z",
  tiktok:
    "M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.79a4.85 4.85 0 0 1-1.01-.1z",
  linkedin:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  facebook:
    "M13.5 22v-9h3l.45-3.5H13.5V7.27c0-1.01.28-1.7 1.74-1.7h1.86V2.44a25.1 25.1 0 0 0-2.71-.14c-2.68 0-4.52 1.64-4.52 4.66V9.5H6.84V13h3.03v9h3.63z",
  reddit:
    "M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z",
};

/** Icône d'un réseau social (ou lien externe pour un portfolio). */
export function SocialIcon({
  platform,
  size = 15,
  ...props
}: IconProps & { platform: SocialPlatform }) {
  if (platform === "portfolio") {
    return (
      <Svg viewBox="0 0 24 24" size={size} {...props}>
        <path
          d="M13 5h6v6M19 5l-8 8"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="square"
        />
        <path
          d="M17 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="square"
        />
      </Svg>
    );
  }
  return (
    <Svg viewBox="0 0 24 24" size={size} {...props}>
      <path d={socialPaths[platform]} fill="currentColor" />
    </Svg>
  );
}
