"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { StatusPageView } from "@/components/shared/status-page-view";
import { Button } from "@/components/ui/button";

/** Erreur inattendue au rendu d'une page (500). */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("Status");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPageView
      kind="server-error"
      texts={{
        title: t("server-error.title"),
        description: t("server-error.description"),
      }}
      common={{
        home: t("home"),
        contact: t("contact"),
        games: t("games"),
      }}
      action={
        <Button onClick={reset} className="w-full sm:w-auto">
          {t("retry")}
        </Button>
      }
    />
  );
}
