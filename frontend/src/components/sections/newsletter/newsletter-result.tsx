import { getTranslations } from "next-intl/server";
import { FormSuccess } from "@/components/forms/form-success";
import { Container } from "@/components/shared/container";
import { PageBanner } from "@/components/shared/page-banner";
import { Button } from "@/components/ui/button";
import { Link, withHash } from "@/i18n/navigation";

/** Page de résultat du lien de confirmation d'inscription à la newsletter. */
export async function NewsletterResult({ kind }: { kind: "confirmed" | "error" }) {
  const t = await getTranslations(`NewsletterPage.${kind}`);

  return (
    <>
      <PageBanner eyebrow={t("eyebrow")} title={t("title")} />
      <Container size="prose" className="py-16 md:py-20">
        {kind === "confirmed" ? (
          <FormSuccess
            title={t("panelTitle")}
            action={
              <Button asChild variant="outline">
                <Link href="/">{t("back")}</Link>
              </Button>
            }
          >
            {t("description")}
          </FormSuccess>
        ) : (
          <div
            role="alert"
            className="border-2 border-copper/35 bg-copper/6 px-8 py-12 text-center chamfer-12"
          >
            <p className="mx-auto mb-7 max-w-md text-base leading-relaxed text-mist">
              {t("description")}
            </p>
            <Button asChild>
              <Link href={withHash("/", "newsletter")}>{t("retry")}</Link>
            </Button>
          </div>
        )}
      </Container>
    </>
  );
}
