import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { ProductReviews } from "@/features/account/components/product-reviews";
import { WishlistButton } from "@/features/account/components/wishlist-button";
import { ProductGallery } from "@/features/catalog/components/product-gallery";
import { ProductGrid } from "@/features/catalog/components/product-grid";
import { VariantSelector } from "@/features/catalog/components/variant-selector";
import { buildProductJsonLd } from "@/features/catalog/lib/filters";
import { getProductDetailBySlug } from "@/features/catalog/lib/queries";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const detail = await getProductDetailBySlug(slug);
  if (!detail) return { title: "Sahra Wear" };
  const p = detail.product;
  const name = locale === "ar" ? p.nameAr : p.nameEn;
  const description = locale === "ar" ? p.descriptionAr : p.descriptionEn;
  const image = p.images[0]?.url;

  return {
    title: `${name} — Sahra Wear`,
    description,
    openGraph: {
      title: name,
      description,
      images: image ? [image] : undefined,
    },
    alternates: {
      languages: {
        en: `/en/product/${slug}`,
        ar: `/ar/product/${slug}`,
      },
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const [{ locale, slug }, t, tAccount] = await Promise.all([
    params,
    getTranslations("product"),
    getTranslations("account"),
  ]);

  const detail = await getProductDetailBySlug(slug);
  if (!detail) {
    notFound();
  }

  const { product, related } = detail;
  const isAr = locale === "ar";
  const name = isAr ? product.nameAr : product.nameEn;
  const description = isAr ? product.descriptionAr : product.descriptionEn;
  const material = isAr ? product.materialAr : product.materialEn;
  const careNotes = isAr ? product.careNotesAr : product.careNotesEn;

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const jsonLd = buildProductJsonLd({
    name,
    description,
    imageUrl: product.images[0]?.url,
    url: `${baseUrl}/${locale}/product/${product.slug}`,
    sku: product.variants[0]?.sku,
    priceFils: product.variants[0]?.priceFils ?? 0,
    inStock: product.variants.some((v) => v.stockQty > 0),
  });

  return (
    <Container className="py-10 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-terracotta">
          Sahra Wear
        </Link>
        <span>/</span>
        <Link
          href={`/category/${product.category.slug}`}
          className="hover:text-terracotta"
        >
          {isAr ? product.category.nameAr : product.category.nameEn}
        </Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <ProductGallery images={product.images} fallbackName={name} />

        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
              {isAr ? product.category.nameAr : product.category.nameEn}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-espresso sm:text-4xl">
              {name}
            </h1>
          </div>

          <VariantSelector variants={product.variants} />

          <WishlistButton productId={product.id} />

          <div className="space-y-1.5 rounded-sm border border-border bg-sand-light/60 p-4 text-xs text-espresso-soft">
            <p className="font-medium text-espresso">
              {tAccount("deliverySummary")}
            </p>
            <p>
              {tAccount("returnsPolicyShort")}{" "}
              <Link href="/info/returns" className="text-terracotta hover:underline">
                {t("viewFullDetails")}
              </Link>
            </p>
          </div>

          <div className="space-y-4 border-t border-border pt-6 text-sm leading-relaxed text-espresso-soft">
            <p>{description}</p>

            {material ? (
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-espresso">
                  {t("material")}
                </h2>
                <p className="mt-1">{material}</p>
              </div>
            ) : null}

            {careNotes ? (
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-espresso">
                  {t("careNotes")}
                </h2>
                <p className="mt-1">{careNotes}</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <ProductReviews productId={product.id} />

      {related.length > 0 ? (
        <section className="mt-20 border-t border-border pt-14">
          <h2 className="mb-8 font-serif text-3xl font-medium text-espresso">
            {t("relatedTitle")}
          </h2>
          <ProductGrid products={related} columns={4} />
        </section>
      ) : null}
    </Container>
  );
}
