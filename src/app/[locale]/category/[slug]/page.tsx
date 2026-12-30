import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { CatalogFilters } from "@/features/catalog/components/catalog-filters";
import { ProductGrid } from "@/features/catalog/components/product-grid";
import { parseCatalogFilters } from "@/features/catalog/lib/filters";
import {
  getCategoryWithChildren,
  queryCatalogProducts,
} from "@/features/catalog/lib/queries";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const category = await getCategoryWithChildren(slug);
  if (!category) return { title: "Sahra Wear" };
  const name = locale === "ar" ? category.nameAr : category.nameEn;
  return {
    title: `${name} — Sahra Wear`,
    description:
      (locale === "ar" ? category.descriptionAr : category.descriptionEn) ??
      undefined,
    alternates: {
      languages: {
        en: `/en/category/${slug}`,
        ar: `/ar/category/${slug}`,
      },
    },
  };
}

export default async function CategoryPage({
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

  const category = await getCategoryWithChildren(slug);
  if (!category) {
    notFound();
  }

  const filters = parseCatalogFilters(rawSearch);
  const { products, availableSizes, availableColors } =
    await queryCatalogProducts({ ...filters, categorySlug: slug });

  const name = locale === "ar" ? category.nameAr : category.nameEn;
  const description =
    locale === "ar" ? category.descriptionAr : category.descriptionEn;

  return (
    <Container className="py-12 sm:py-16">
      <header className="mb-8 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-terracotta">
            Sahra Wear
          </Link>
          {category.parent ? (
            <>
              <span>/</span>
              <Link
                href={`/category/${category.parent.slug}`}
                className="hover:text-terracotta"
              >
                {locale === "ar"
                  ? category.parent.nameAr
                  : category.parent.nameEn}
              </Link>
            </>
          ) : null}
        </div>
        <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-espresso">
          {name}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm text-espresso-soft">
            {description}
          </p>
        ) : null}

        {category.children.length > 0 ? (
          <div className="mt-5 flex flex-wrap gap-2">
            {category.children.map((child) => (
              <Link
                key={child.id}
                href={`/category/${child.slug}`}
                className="rounded-sm border border-border bg-white px-3.5 py-1.5 text-xs font-medium text-espresso transition-colors hover:border-terracotta"
              >
                {locale === "ar" ? child.nameAr : child.nameEn}
              </Link>
            ))}
          </div>
        ) : null}
      </header>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <div className="lg:col-span-2">
          <CatalogFilters
            availableSizes={availableSizes}
            availableColors={availableColors}
            totalCount={products.length}
          />
        </div>
        <div className="lg:col-span-2">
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
        </div>
      </div>
    </Container>
  );
}
