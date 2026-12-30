import { getTranslations } from "next-intl/server";
import { getStorefrontHomeData } from "@/features/catalog/lib/queries";
import { BundleOffersSection } from "@/features/growth/components/bundle-offers-section";
import { FlashSaleBanner } from "@/features/growth/components/flash-sale-banner";
import { ShopTheLookSection } from "@/features/growth/components/shop-the-look-section";
import { DEMO_FLASH_SALE } from "@/features/growth/lib/demo-growth";
import { CategoriesSection } from "@/features/home/components/categories-section";
import { CollectionsSection } from "@/features/home/components/collections-section";
import { HeroSection } from "@/features/home/components/hero-section";
import { NewsletterSection } from "@/features/home/components/newsletter-section";
import { ProductShelf } from "@/features/home/components/product-shelf";

export default async function HomePage() {
  const [t, data] = await Promise.all([
    getTranslations("home"),
    getStorefrontHomeData(),
  ]);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: "Sahra Wear",
    url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    currenciesAccepted: "AED",
    areaServed: "AE",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <FlashSaleBanner sale={DEMO_FLASH_SALE} />
      <HeroSection banner={data.banner} />
      <CategoriesSection />
      <ProductShelf
        title={t("newArrivalsTitle")}
        subtitle={t("newArrivalsSubtitle")}
        products={data.newArrivals}
        viewAllHref="/collections/new-in"
        viewAllLabel={t("viewAll")}
      />
      <BundleOffersSection />
      <CollectionsSection />
      <ShopTheLookSection />
      <ProductShelf
        title={t("featuredTitle")}
        subtitle={t("featuredSubtitle")}
        products={data.featured}
        viewAllHref="/collections/ramadan-eid"
        viewAllLabel={t("viewAll")}
      />
      <ProductShelf
        title={t("bestSellersTitle")}
        subtitle={t("bestSellersSubtitle")}
        products={data.bestSellers}
        viewAllHref="/collections/sale"
        viewAllLabel={t("viewAll")}
        muted
      />
      <NewsletterSection />
    </>
  );
}
