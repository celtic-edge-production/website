import localFont from "next/font/local";

/**
 * Polices de la charte, auto-hébergées (aucun appel à Google Fonts au build ni au runtime).
 * Fichiers issus de @fontsource-variable (licence OFL, voir *-OFL.txt).
 */
export const cinzel = localFont({
  src: "./cinzel-latin-wght-normal.woff2",
  weight: "600 900",
  style: "normal",
  display: "swap",
  variable: "--font-cinzel",
  fallback: ["Georgia", "serif"],
});

export const inter = localFont({
  src: [
    { path: "./inter-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "./inter-latin-wght-italic.woff2", weight: "100 900", style: "italic" },
  ],
  display: "swap",
  variable: "--font-inter",
  fallback: ["system-ui", "sans-serif"],
});
