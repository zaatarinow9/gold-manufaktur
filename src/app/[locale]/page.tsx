import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

import { HomeContent } from "@/components/site/HomeContent";
import { PromoPopup } from "@/components/site/PromoPopup";
import { getHomepageCatalog } from "@/lib/db/catalog";
import { getPublicVisualSettings, resolvePromoPopup } from "@/lib/db/siteSettings";
import { createPageMetadata } from "@/lib/metadata";
import { resolveLocale } from "@/lib/site";

// Cached page; admin changes refresh it at once via revalidatePath, and this
// is only a safety net.
export const revalidate = 600;

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  return createPageMetadata(await resolveLocale(params), "home");
}

export default async function LocaleHomePage({
  params,
}: PageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const [homepageCatalog, visualSettings] = await Promise.all([getHomepageCatalog(locale), getPublicVisualSettings()]);
  return (
    <>
      <PromoPopup promo={resolvePromoPopup(visualSettings.promoPopup, locale)} />
      <HomeContent
        categories={homepageCatalog.categories}
        featuredProducts={homepageCatalog.featuredProducts}
        latestProducts={homepageCatalog.latestProducts}
        heroImageUrl={visualSettings.homepageHeroImageUrl}
      />
    </>
  );
}
