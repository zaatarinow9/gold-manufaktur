import "server-only";

import type { AppLocale } from "@/i18n/routing";
import { parseOptionValues } from "@/lib/catalog/optionValues";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { resolveSupportsNameCustomization } from "@/lib/catalog/nameCustomization";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { TableRow } from "@/lib/supabase/types";
import type {
  CatalogCategory,
  CatalogProduct,
  CatalogProductOptionGroup,
} from "@/types/catalog";

type PublicProductFilters = {
  categorySlug?: string;
  excludeIds?: string[];
  featuredOnly?: boolean;
  limit?: number;
  orderBy?: "latest" | "sort_order";
};

type HomepageCatalog = {
  categories: CatalogCategory[];
  featuredProducts: CatalogProduct[];
  latestProducts: CatalogProduct[];
};

type PublicCatalogSchemaCapabilities = {
  categoriesDeletedAt: boolean;
  optionGroupsDeletedAt: boolean;
  optionsDeletedAt: boolean;
  productsDeletedAt: boolean;
  productsOptionGroupId: boolean;
};

async function hasPublicCatalogColumn(tableName: string, columnName: string) {
  const supabase = createSupabaseAdminClient() as unknown as {
    from: (table: string) => {
      select: (columns: string) => {
        limit: (count: number) => Promise<{
          data: unknown[] | null;
          error: { message: string } | null;
        }>;
      };
    };
  };

  const { error } = await supabase.from(tableName).select(columnName).limit(1);
  return !error;
}

let publicCatalogSchemaCapabilitiesPromise:
  | Promise<PublicCatalogSchemaCapabilities>
  | null = null;

function logDbReadError(scope: string, message: string) {
  console.error(`[catalog] ${scope}: ${message}`);
}

function normalizeText(value: string | null | undefined) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeImageUrl(value: string | null | undefined) {
  return normalizeText(value);
}

function getLocalizedValue<
  Prefix extends
    | "description"
    | "help_text"
    | "label"
    | "name"
    | "placeholder",
  Row extends Record<`${Prefix}_${AppLocale}`, string | null>,
>(row: Row, prefix: Prefix, locale: AppLocale) {
  const candidates = [
    row[`${prefix}_${locale}`],
    row[`${prefix}_de`],
    row[`${prefix}_en`],
    row[`${prefix}_fr`],
    row[`${prefix}_tr`],
    row[`${prefix}_ku`],
    row[`${prefix}_ar`],
  ];

  return candidates.find((value) => normalizeText(value).length > 0)?.trim() ?? "";
}

function getCategoryAccent(name: string, slug: string) {
  const normalizedName = normalizeText(name);
  const firstNameToken = normalizedName.split(/[\s/-]+/u).find(Boolean);

  if (firstNameToken) {
    return firstNameToken;
  }

  const firstSlugToken = slug.split("-").find(Boolean);

  if (!firstSlugToken) {
    return "Collection";
  }

  return firstSlugToken.charAt(0).toUpperCase() + firstSlugToken.slice(1);
}

function getCatalogImage(product: TableRow<"products">, gallery: string[]) {
  return gallery[0] ?? normalizeImageUrl(product.cover_image_url);
}

function getProductOptionGroupId(product: TableRow<"products">) {
  return ((product as TableRow<"products"> & { option_group_id?: string | null })
    .option_group_id ?? null);
}

function getProductGallery(product: TableRow<"products">, gallery: string[]) {
  const normalizedGallery = gallery
    .map((image) => normalizeImageUrl(image))
    .filter(Boolean);
  const coverImage = normalizeImageUrl(product.cover_image_url);

  if (coverImage && !normalizedGallery.includes(coverImage)) {
    normalizedGallery.push(coverImage);
  }

  return normalizedGallery;
}

async function getPublicCatalogSchemaCapabilities() {
  if (!publicCatalogSchemaCapabilitiesPromise) {
    publicCatalogSchemaCapabilitiesPromise = (async () => {
      const [
        categoriesDeletedAt,
        optionGroupsDeletedAt,
        optionsDeletedAt,
        productsDeletedAt,
        productsOptionGroupId,
      ] = await Promise.all([
        hasPublicCatalogColumn("categories", "deleted_at"),
        hasPublicCatalogColumn("option_groups", "deleted_at"),
        hasPublicCatalogColumn("options", "deleted_at"),
        hasPublicCatalogColumn("products", "deleted_at"),
        hasPublicCatalogColumn("products", "option_group_id"),
      ]);

      return {
        categoriesDeletedAt,
        optionGroupsDeletedAt,
        optionsDeletedAt,
        productsDeletedAt,
        productsOptionGroupId,
      } satisfies PublicCatalogSchemaCapabilities;
      })();
  }

  return publicCatalogSchemaCapabilitiesPromise as Promise<PublicCatalogSchemaCapabilities>;
}

async function fetchActiveCategories(
  locale: AppLocale,
  slug?: string
): Promise<CatalogCategory[]> {
  const supabase = createSupabasePublicClient();
  const capabilities = await getPublicCatalogSchemaCapabilities();
  let query = supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (capabilities.categoriesDeletedAt) {
    query = query.is("deleted_at", null);
  }

  if (slug) {
    query = query.eq("slug", slug);
  }

  const { data, error } = await query;

  if (error) {
    logDbReadError("categories", error.message);
    return [];
  }

  return data.map((category) => {
    const name = getLocalizedValue(category, "name", locale);

    return {
      accent: getCategoryAccent(name, category.slug),
      id: category.id,
      imageUrl: normalizeImageUrl(category.image_url),
      name,
      shortDescription:
        getLocalizedValue(category, "description", locale) || name,
      slug: category.slug,
    } satisfies CatalogCategory;
  });
}

async function loadPublicOptionGroups(
  locale: AppLocale,
  groupIds: string[]
): Promise<Map<string, CatalogProductOptionGroup>> {
  if (groupIds.length === 0) {
    return new Map();
  }

  const supabase = createSupabasePublicClient();
  const capabilities = await getPublicCatalogSchemaCapabilities();
  let groupQuery = supabase
    .from("option_groups")
    .select("*")
    .in("id", groupIds)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (capabilities.optionGroupsDeletedAt) {
    groupQuery = groupQuery.is("deleted_at", null);
  }

  let optionQuery = supabase
    .from("options")
    .select("*")
    .in("group_id", groupIds)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (capabilities.optionsDeletedAt) {
    optionQuery = optionQuery.is("deleted_at", null);
  }

  const [{ data: groups, error: groupsError }, { data: options, error: optionsError }] =
    await Promise.all([groupQuery, optionQuery]);

  if (groupsError) {
    logDbReadError("option groups", groupsError.message);
    return new Map();
  }

  if (optionsError) {
    logDbReadError("option fields", optionsError.message);
    return new Map();
  }

  const optionsByGroupId = new Map<string, CatalogProductOptionGroup["options"]>();

  (options ?? []).forEach((option) => {
    const current = optionsByGroupId.get(option.group_id) ?? [];
    current.push({
      helpText: getLocalizedValue(
        option as TableRow<"options"> &
          Record<`help_text_${AppLocale}`, string | null>,
        "help_text",
        locale
      ),
      id: option.id,
      isRequired: option.is_required,
      key: option.key,
      label: getLocalizedValue(option, "label", locale),
      placeholder: getLocalizedValue(
        option as TableRow<"options"> &
          Record<`placeholder_${AppLocale}`, string | null>,
        "placeholder",
        locale
      ),
      type: option.type,
      values: parseOptionValues(option.values_json, locale),
    });
    optionsByGroupId.set(option.group_id, current);
  });

  return new Map(
    (groups ?? []).map((group) => [
      group.id,
      {
        id: group.id,
        key: group.key,
        name: getLocalizedValue(group, "name", locale),
        options: optionsByGroupId.get(group.id) ?? [],
      } satisfies CatalogProductOptionGroup,
    ])
  );
}

async function hydratePublicProducts(
  locale: AppLocale,
  products: TableRow<"products">[]
): Promise<CatalogProduct[]> {
  if (products.length === 0) {
    return [];
  }

  const supabase = createSupabasePublicClient();
  const capabilities = await getPublicCatalogSchemaCapabilities();
  const categoryIds = [
    ...new Set(products.map((product) => product.category_id).filter(Boolean)),
  ] as string[];
  const optionGroupIds = capabilities.productsOptionGroupId
    ? [
        ...new Set(
          products
            .map((product) => getProductOptionGroupId(product))
            .filter(Boolean)
        ),
      ] as string[]
    : [];
  let categoryQuery = categoryIds.length > 0
    ? supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .in("id", categoryIds)
    : null;

  if (categoryQuery && capabilities.categoriesDeletedAt) {
    categoryQuery = categoryQuery.is("deleted_at", null);
  }

  const [categoryResult, imageMap, optionGroupMap] = await Promise.all([
    categoryQuery
      ? categoryQuery
      : Promise.resolve({ data: [], error: null }),
    getProductImages(products.map((product) => product.id)),
    loadPublicOptionGroups(locale, optionGroupIds),
  ]);

  if (categoryResult.error) {
    logDbReadError("product categories", categoryResult.error.message);
    return [];
  }

  const categoryById = new Map(
    categoryResult.data.map((category) => [category.id, category])
  );

  return products.flatMap((product) => {
    if (product.category_id && !categoryById.has(product.category_id)) {
      return [];
    }

    const category = product.category_id
      ? categoryById.get(product.category_id) ?? null
      : null;
    const gallery = getProductGallery(product, imageMap[product.id] ?? []);
    const categoryName = category
      ? getLocalizedValue(category, "name", locale)
      : "";
    const optionGroup = capabilities.productsOptionGroupId
      ? optionGroupMap.get(getProductOptionGroupId(product) ?? "") ?? null
      : null;

    return [{
      categoryId: product.category_id,
      categoryName,
      categorySlug: category?.slug ?? "all",
      createdAt: product.created_at,
      gallery,
      id: product.id,
      imageUrl: getCatalogImage(product, gallery),
      isFeatured: product.is_featured,
      name: getLocalizedValue(product, "name", locale),
      optionGroup,
      shortDescription:
        getLocalizedValue(product, "description", locale) ||
        getLocalizedValue(product, "name", locale),
      sku: product.sku,
      slug: product.slug,
      supportsNameCustomization: resolveSupportsNameCustomization(
        category?.supports_name_customization ?? false,
        product.supports_name_customization ?? null
      ),
      tags: product.tags ?? [],
    } satisfies CatalogProduct];
  });
}

export async function getProductImages(productIds: string[]) {
  if (productIds.length === 0) {
    return {} as Record<string, string[]>;
  }

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("product_images")
    .select("product_id, image_url, sort_order")
    .in("product_id", productIds)
    .order("sort_order", { ascending: true });

  if (error) {
    logDbReadError("product images", error.message);
    return {} as Record<string, string[]>;
  }

  return data.reduce<Record<string, string[]>>((imageMap, image) => {
    const normalizedImage = normalizeImageUrl(image.image_url);

    if (!normalizedImage) {
      return imageMap;
    }

    const current = imageMap[image.product_id] ?? [];

    if (!current.includes(normalizedImage)) {
      current.push(normalizedImage);
      imageMap[image.product_id] = current;
    }

    return imageMap;
  }, {});
}

export async function getPublicCategories(
  locale: AppLocale
): Promise<CatalogCategory[]> {
  return fetchActiveCategories(locale);
}

export async function getPublicProducts(
  locale: AppLocale,
  filters: PublicProductFilters = {}
): Promise<CatalogProduct[]> {
  const supabase = createSupabasePublicClient();
  const capabilities = await getPublicCatalogSchemaCapabilities();
  const categoryIds = filters.categorySlug
    ? (await fetchActiveCategories(locale, filters.categorySlug)).map(
        (category) => category.id
      )
    : [];

  if (filters.categorySlug && categoryIds.length === 0) {
    return [];
  }

  let query = supabase
    .from("products")
    .select("*")
    .eq("is_active", true);

  if (capabilities.productsDeletedAt) {
    query = query.is("deleted_at", null);
  }

  if (filters.featuredOnly) {
    query = query.eq("is_featured", true);
  }

  if (categoryIds.length > 0) {
    query = query.in("category_id", categoryIds);
  }

  if (filters.excludeIds && filters.excludeIds.length > 0) {
    query = query.not(
      "id",
      "in",
      `(${filters.excludeIds.map((id) => `"${id}"`).join(",")})`
    );
  }

  if (filters.orderBy === "latest") {
    query = query
      .order("created_at", { ascending: false })
      .order("sort_order", { ascending: true });
  } else {
    query = query
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
  }

  if (filters.limit) {
    query = query.limit(filters.limit);
  }

  const { data, error } = await query;

  if (error) {
    logDbReadError("products", error.message);
    return [];
  }

  return hydratePublicProducts(locale, data);
}

export async function getFeaturedProducts(
  locale: AppLocale,
  limit = 4
): Promise<CatalogProduct[]> {
  return getPublicProducts(locale, {
    featuredOnly: true,
    limit,
    orderBy: "sort_order",
  });
}

export async function getLatestProducts(
  locale: AppLocale,
  limit = 4
): Promise<CatalogProduct[]> {
  return getPublicProducts(locale, {
    limit,
    orderBy: "latest",
  });
}

export async function getHomepageCatalog(
  locale: AppLocale
): Promise<HomepageCatalog> {
  const [categories, products] = await Promise.all([
    getPublicCategories(locale),
    getPublicProducts(locale),
  ]);
  const featuredProducts = products.filter((product) => product.isFeatured).slice(0, 8);
  const featuredIds = new Set(featuredProducts.map((product) => product.id));
  const latestProducts = [...products]
    .filter((product) => !featuredIds.has(product.id))
    .sort((left, right) => (Date.parse(right.createdAt) || 0) - (Date.parse(left.createdAt) || 0))
    .slice(0, 8);

  // Only categories that actually have pieces are listed, each with the photo
  // of its first piece, so the index never leads to an empty page.
  const firstImageByCategory = new Map<string, string>();
  for (const product of products) {
    if (product.categoryId && product.imageUrl && !firstImageByCategory.has(product.categoryId)) {
      firstImageByCategory.set(product.categoryId, product.imageUrl);
    }
  }
  const stockedCategories = categories
    .filter((category) => firstImageByCategory.has(category.id))
    .map((category) => ({ ...category, imageUrl: firstImageByCategory.get(category.id) ?? category.imageUrl }));

  return { categories: stockedCategories, featuredProducts, latestProducts };
}

export async function getPublicProductByIdOrSlug(
  locale: AppLocale,
  identifier: string
): Promise<CatalogProduct | null> {
  const normalized = identifier.trim();

  if (!normalized) {
    return null;
  }

  const products = await getPublicProducts(locale);
  return (
    products.find(
      (product) => product.id === normalized || product.slug === normalized
    ) ?? null
  );
}
