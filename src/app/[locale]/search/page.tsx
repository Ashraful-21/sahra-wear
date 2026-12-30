import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { CatalogFilters } from "@/features/catalog/components/catalog-filters";
import { ProductGrid } from "@/features/catalog/components/product-grid";
import { parseCatalogFilters } from "@/features/catalog/lib/filters";
import { queryCatalogProducts } from "@/features/catalog/lib/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "search" });
  return { title: `${t("title")} — Sahra Wear` };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [rawSearch, tSearch, tCatalog] = await Promise.all([
    searchParams,
    getTranslations("search"),
    getTranslations("catalog"),
  ]);

  const filters = parseCatalogFilters(rawSearch);
  const { products, availableSizes, availableColors } = filters.q
    ? await queryCatalogProducts(filters)
    : { products: [], availableSizes: [], availableColors: [] };

  return (
    <Container className="py-12 sm:py-16">
      <header className="mb-8 border-b border-border pb-6">
        <h1 className="font-serif text-4xl font-medium tracking-tight text-espresso">
          {filters.q ? tSearch("resultsFor", { query: filters.q }) : tSearch("title")}
        </h1>
        {!filters.q ? (
          <p className="mt-2 text-sm text-espresso-soft">
            {tSearch("emptyPrompt")}
          </p>
        ) : null}
      </header>

      {filters.q ? (
        <>
          <CatalogFilters
            availableSizes={availableSizes}
            availableColors={availableColors}
            totalCount={products.length}
          />
          {products.length === 0 ? (
            <div className="rounded-sm border border-border bg-white/60 px-6 py-16 text-center">
              <h2 className="font-serif text-2xl text-espresso">
                {tCatalog("emptyTitle")}
              </h2>
              <p className="mt-2 text-sm text-espresso-soft">
                {tSearch("noResults")}
              </p>
            </div>
          ) : (
            <ProductGrid products={products} columns={4} />
          )}
        </>
      ) : null}
    </Container>
  );
}
