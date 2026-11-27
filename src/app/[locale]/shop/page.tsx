import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { ProductGrid } from "@/components/shop/ProductGrid";
import { PageHeader } from "@/components/site/PageHeader";
import { getPublicCategories, getPublicProducts } from "@/lib/db/catalog";
import { getPublicVisualSettings } from "@/lib/db/siteSettings";
import { createPageMetadata } from "@/lib/metadata";
import { resolveLocale } from "@/lib/site";

// Cached page; admin changes refresh it at once via revalidatePath, and this
// is only a safety net.
export const revalidate = 600;

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return createPageMetadata(await resolveLocale(params), "shop");
}

export default async function ShopPage({ params }: PageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Shop.hero" });
  const [categories, products, visualSettings] = await Promise.all([
    getPublicCategories(locale),
    getPublicProducts(locale),
    getPublicVisualSettings(),
  ]);

  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} imageUrl={visualSettings.shopHeroImageUrl} />
      <ProductGrid
        categories={categories.filter((category) => products.some((product) => product.categoryId === category.id))}
        products={products}
      />
    </>
  );
}
