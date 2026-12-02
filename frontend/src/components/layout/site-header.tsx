import { getTranslations } from "next-intl/server";
import * as rootParams from "next/root-params";
import { Button } from "@/components/ui/button";
import { getGames } from "@/content";
import { Link, withHash } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { DesktopNav } from "./desktop-nav";
import { HeaderShell } from "./header-shell";
import { LocaleSwitcher } from "./locale-switcher";
import { MobileNav } from "./mobile-nav";
import type { NavEntry } from "./nav-types";

export async function SiteHeader() {
  const locale = (await rootParams.locale()) as AppLocale;
  const [t, games] = await Promise.all([getTranslations("Navigation"), getGames(locale)]);

  const entries: NavEntry[] = [
    {
      label: t("creations"),
      href: "/jeux",
      match: ["/jeux"],
      items: [
        { label: t("allCreations"), href: "/jeux" },
        ...games.map((game, i) => ({
          label: game.title,
          href: { pathname: "/jeux/[slug]" as const, params: { slug: game.slug } },
          separatorBefore: i === 0,
        })),
      ],
    },
    {
      label: t("studio"),
      href: "/studio",
      match: ["/studio", "/contact"],
      items: [
        { label: t("about"), href: "/studio" },
        { label: t("contact"), href: "/contact" },
        { label: t("faq"), href: withHash("/soumettre", "faq") },
      ],
    },
    { label: t("publishers"), href: "/editeurs", match: ["/editeurs"] },
    { label: t("blog"), href: "/blog", match: ["/blog"] },
  ];

  return (
    <HeaderShell>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label={t("home")}>
          <span className="font-display text-[13px] tracking-[0.35em] text-parchment uppercase transition-colors group-hover:text-teal">
            Celtic Edge
          </span>
        </Link>

        <DesktopNav entries={entries} label={t("mainNav")} />

        <div className="flex shrink-0 items-center gap-4">
          <LocaleSwitcher className="hidden lg:flex" />
          <Button asChild className="hidden lg:inline-flex">
            <Link href="/soumettre">{t("submitProject")}</Link>
          </Button>
          <MobileNav
            entries={entries}
            labels={{ open: t("toggleMenu"), nav: t("mainNav") }}
            cta={{ label: t("submitProject"), href: "/soumettre" }}
            localeSwitcher={<LocaleSwitcher />}
          />
        </div>
      </div>
    </HeaderShell>
  );
}
