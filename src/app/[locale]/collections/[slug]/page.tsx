import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { CatalogFilters } from "@/features/catalog/components/catalog-filters";
import { ProductGrid } from "@/features/catalog/components/product-grid";
import { parseCatalogFilters } from "@/features/catalog/lib/filters";
import {
  getCollectionBySlug,
  queryCatalogProducts,
} from "@/features/catalog/lib/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return { title: "Sahra Wear" };
  const name = locale === "ar" ? collection.nameAr : collection.nameEn;
  return {
    title: `${name} — Sahra Wear`,
    alternates: {
      languages: {
        en: `/en/collections/${slug}`,
        ar: `/ar/collections/${slug}`,
      },
    },
  };
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ locale, slug }, rawSearch, t] = await Promise.all([
    params,
    searchParams,
    getTranslations("catalog"),
  ]);

  const collection = await getCollectionBySlug(slug);
  if (!collection) {
    notFound();
  }

  const filters = parseCatalogFilters(rawSearch);
  const { products, availableSizes, availableColors } =
    await queryCatalogProducts({ ...filters, collectionSlug: slug });

  const name = locale === "ar" ? collection.nameAr : collection.nameEn;
  const description =
    locale === "ar" ? collection.descriptionAr : collection.descriptionEn;

  return (
    <Container className="py-12 sm:py-16">
      <header className="mb-8 border-b border-border pb-6">
        <h1 className="font-serif text-4xl font-medium tracking-tight text-espresso">
          {name}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm text-espresso-soft">
            {description}
          </p>
        ) : null}
      </header>

      <CatalogFilters
        availableSizes={availableSizes}
        availableColors={availableColors}
        totalCount={products.length}
      />

      {products.length === 0 ? (
        <div className="rounded-sm border border-border bg-white/60 px-6 py-16 text-center">
          <h2 className="font-serif text-2xl text-espresso">
            {t("emptyTitle")}
          </h2>
          <p className="mt-2 text-sm text-espresso-soft">
            {t("emptyDescription")}
          </p>
        </div>
      ) : (
        <ProductGrid products={products} columns={4} />
      )}
    </Container>
  );
}
