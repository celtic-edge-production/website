import { getTranslations } from "next-intl/server";
import { SocialIcon } from "@/components/brand/icons";
import { Panel, PanelTitle } from "@/components/shared/panel";
import { siteConfig, socialLabels } from "@/config/site";

const CONTACT_SOCIALS = ["x", "bluesky", "instagram"] as const;

export async function ContactAside() {
  const t = await getTranslations("ContactPage.aside");
  const socials = siteConfig.socials.filter((s) =>
    (CONTACT_SOCIALS as readonly string[]).includes(s.platform),
  );

  return (
    <div className="space-y-5">
      <Panel className="p-6">
        <PanelTitle className="mb-5">{t("details")}</PanelTitle>
        <dl className="space-y-4">
          {(
            [
              ["general", siteConfig.emails.general],
              ["press", siteConfig.emails.press],
            ] as const
          ).map(([key, email]) => (
            <div key={key}>
              <dt className="mb-1 block font-display text-[9px] tracking-[0.2em] text-mist/40 uppercase">
                {t(`emails.${key}`)}
              </dt>
              <dd>
                <a
                  href={`mailto:${email}`}
                  className="text-sm text-parchment/70 transition-colors hover:text-teal"
                >
                  {email}
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel className="p-6">
        <PanelTitle className="mb-5">{t("socials")}</PanelTitle>
        <ul className="flex gap-2">
          {socials.map((s) => (
            <li key={s.platform}>
              <a
                href={s.url}
                aria-label={socialLabels[s.platform]}
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center border border-copper/20 text-mist/45 transition-all chamfer-5 hover:text-teal"
              >
                <SocialIcon platform={s.platform} />
              </a>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="p-6">
        <PanelTitle className="mb-3">{t("pressNoteTitle")}</PanelTitle>
        <p className="text-xs leading-relaxed text-mist/60">{t("pressNote")}</p>
      </Panel>
    </div>
  );
}
