import { cacheLife } from "next/cache";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import * as rootParams from "next/root-params";
import { SocialIcon } from "@/components/brand/icons";
import { LineDivider } from "@/components/brand/ornaments";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Container } from "@/components/shared/container";
import { siteConfig, socialLabels } from "@/config/site";
import { getGames } from "@/content";
import { Link, type Href, withHash } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { LocaleSwitcher } from "./locale-switcher";

/** Année du copyright, figée au build (lire l'heure courante rendrait la page dynamique). */
async function getCopyrightYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

function FooterHeading({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-4 eyebrow text-copper">{children}</h2>;
}

function FooterLink({ href, children }: { href: Href; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="block text-xs tracking-wide text-mist/80 transition-colors hover:text-parchment"
      >
        {children}
      </Link>
    </li>
  );
}

export async function SiteFooter() {
  const locale = (await rootParams.locale()) as AppLocale;
  const [t, tNav, games, year] = await Promise.all([
    getTranslations("Footer"),
    getTranslations("Navigation"),
    getGames(locale),
    getCopyrightYear(),
  ]);

  return (
    <footer className="bg-ink">
      <Container className="pb-8">
        <LineDivider className="mb-14" />
        <div className="mb-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Marque */}
          <div>
            <Link href="/" className="mb-4 inline-block transition-opacity hover:opacity-80">
              <Image
                src="/logo.png"
                alt={siteConfig.name}
                width={1619}
                height={390}
                className="h-10 w-auto"
              />
            </Link>
            <p className="mb-5 max-w-50 text-xs leading-relaxed text-mist/70">{t("tagline")}</p>
            <ul className="flex flex-wrap gap-2">
              {siteConfig.socials.map((social) => (
                <li key={social.platform}>
                  <a
                    href={social.url}
                    aria-label={socialLabels[social.platform]}
                    rel="noopener noreferrer"
                    target={social.url.startsWith("http") ? "_blank" : undefined}
                    className="flex size-8 items-center justify-center border-2 border-copper/18 text-mist/75 transition-all duration-200 chamfer-5 hover:text-teal"
                  >
                    <SocialIcon platform={social.platform} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Nos créations */}
          <nav aria-label={tNav("creations")}>
            <FooterHeading>{tNav("creations")}</FooterHeading>
            <ul className="space-y-2.5">
              <FooterLink href="/jeux">{tNav("allCreations")}</FooterLink>
              {games.map((game) => (
                <FooterLink
                  key={game.slug}
                  href={{ pathname: "/jeux/[slug]", params: { slug: game.slug } }}
                >
                  {game.title}
                </FooterLink>
              ))}
            </ul>
          </nav>

          {/* Studio + Blog */}
          <nav aria-label={tNav("studio")}>
            <FooterHeading>{tNav("studio")}</FooterHeading>
            <ul className="mb-7 space-y-2.5">
              <FooterLink href="/studio">{tNav("about")}</FooterLink>
              <FooterLink href="/editeurs">{tNav("publishers")}</FooterLink>
              <FooterLink href="/contact">{tNav("contact")}</FooterLink>
              <FooterLink href="/soumettre">{tNav("submitProject")}</FooterLink>
              <FooterLink href={withHash("/soumettre", "faq")}>{tNav("faq")}</FooterLink>
            </ul>
            <FooterHeading>{tNav("blog")}</FooterHeading>
            <ul>
              <FooterLink href="/blog">{tNav("allPosts")}</FooterLink>
            </ul>
          </nav>

          {/* Newsletter (cible des liens « /#newsletter ») */}
          <div id="newsletter" className="scroll-mt-24">
            <FooterHeading>{t("newsletterTitle")}</FooterHeading>
            <NewsletterForm variant="compact" />
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-copper/12 pt-7 sm:flex-row">
          <p className="text-xs tracking-wide text-mist/65">{t("copyright", { year })}</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link
              href="/mentions-legales"
              className="text-xs tracking-wide text-mist/65 transition-colors hover:text-parchment"
            >
              {tNav("legalNotice")}
            </Link>
            <Link
              href="/confidentialite"
              className="text-xs tracking-wide text-mist/65 transition-colors hover:text-parchment"
            >
              {tNav("privacy")}
            </Link>
            <LocaleSwitcher />
          </div>
        </div>
      </Container>
    </footer>
  );
}
