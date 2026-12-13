import type { StaticImageData } from "next/image";
import appStore from "@/assets/stores/app-store.png";
import epicGames from "@/assets/stores/epic-games.png";
import googlePlay from "@/assets/stores/google-play.png";
import nintendoEshop from "@/assets/stores/nintendo-eshop.png";
import playstation from "@/assets/stores/playstation.png";
import steam from "@/assets/stores/steam.png";
import xbox from "@/assets/stores/xbox.png";
import type { StorePlatform } from "@/content/models";

export interface StoreVisual {
  name: string;
  logo: StaticImageData;
  /** Couleurs de la carte boutique (bordure, fond dégradé, halo) */
  border: string;
  background: string;
  glow: string;
}

/** Identité visuelle de chaque boutique (page jeu, section « Disponible sur »). */
export const storeVisuals: Record<StorePlatform, StoreVisual> = {
  steam: {
    name: "Steam",
    logo: steam,
    border: "rgba(102,192,244,0.3)",
    background: "linear-gradient(135deg, rgba(23,49,68,0.96), rgba(12,24,34,0.98))",
    glow: "rgba(102,192,244,0.13)",
  },
  "epic-games": {
    name: "Epic Games",
    logo: epicGames,
    border: "rgba(237,230,214,0.2)",
    background: "linear-gradient(135deg, rgba(35,35,35,0.98), rgba(10,12,12,0.98))",
    glow: "rgba(237,230,214,0.08)",
  },
  xbox: {
    name: "Xbox",
    logo: xbox,
    border: "rgba(126,185,0,0.32)",
    background: "linear-gradient(135deg, rgba(24,48,24,0.98), rgba(10,20,14,0.98))",
    glow: "rgba(126,185,0,0.14)",
  },
  playstation: {
    name: "PlayStation Store",
    logo: playstation,
    border: "rgba(72,114,187,0.34)",
    background: "linear-gradient(135deg, rgba(19,38,73,0.98), rgba(9,18,36,0.98))",
    glow: "rgba(50,92,170,0.16)",
  },
  "nintendo-eshop": {
    name: "Nintendo eShop",
    logo: nintendoEshop,
    border: "rgba(230,0,18,0.3)",
    background: "linear-gradient(135deg, rgba(66,18,22,0.98), rgba(24,10,12,0.98))",
    glow: "rgba(230,0,18,0.13)",
  },
  "google-play": {
    name: "Google Play",
    logo: googlePlay,
    border: "rgba(52,168,232,0.3)",
    background: "linear-gradient(135deg, rgba(18,43,54,0.98), rgba(10,22,27,0.98))",
    glow: "rgba(52,168,232,0.13)",
  },
  "app-store": {
    name: "App Store",
    logo: appStore,
    border: "rgba(38,154,232,0.32)",
    background: "linear-gradient(135deg, rgba(18,43,67,0.98), rgba(9,22,35,0.98))",
    glow: "rgba(38,154,232,0.14)",
  },
};
