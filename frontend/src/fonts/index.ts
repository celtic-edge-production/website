import localFont from "next/font/local";

/**
 * Polices de la charte, auto-hébergées (aucun appel à Google Fonts au build ni au runtime).
 * Licence OFL, voir *-OFL.txt.
 */
export const caesar = localFont({
  src: "./caesardressing-regular.ttf",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-caesar",
  fallback: ["Georgia", "serif"],
});

export const lato = localFont({
  src: [
    { path: "./lato-regular.ttf", weight: "400", style: "normal" },
    { path: "./lato-italic.ttf", weight: "400", style: "italic" },
    { path: "./Lato-Bold.ttf", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--font-lato",
  fallback: ["system-ui", "sans-serif"],
});
