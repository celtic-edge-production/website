import { getTranslations } from "next-intl/server";
import { Tag, type TagTone } from "@/components/ui/tag";
import type { ArticleCategory, GameStatus } from "@/content";

const statusTone: Record<GameStatus, TagTone> = { dev: "teal", soon: "muted", released: "green" };

const categoryTone: Record<ArticleCategory, TagTone> = {
  devlog: "teal",
  studio: "copper",
  announcement: "muted",
  event: "copper",
};

/** Statut d'un jeu (« En développement »…). */
export async function GameStatusTag({ status }: { status: GameStatus }) {
  const t = await getTranslations("GameStatus");
  return <Tag tone={statusTone[status]}>{t(status)}</Tag>;
}

/** Catégorie d'un article (« Devlog », « Studio »…). */
export async function ArticleCategoryTag({ category }: { category: ArticleCategory }) {
  const t = await getTranslations("ArticleCategory");
  return <Tag tone={categoryTone[category]}>{t(category)}</Tag>;
}
