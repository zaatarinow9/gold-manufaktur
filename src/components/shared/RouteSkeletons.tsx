"use client";

// A client component so the loading screen takes its text from the page's
// translation provider instead of reading the request headers, which would
// stop every page from being cached.
import { useTranslations } from "next-intl";

import { BrandLoader } from "@/components/shared/BrandLoader";

export function PublicRouteSkeleton() {
  const t = useTranslations("Common");
  return <BrandLoader label={t("loading")} />;
}

export function AdminRouteSkeleton() {
  const t = useTranslations("Common");
  return <BrandLoader label={t("loading")} size="md" />;
}
