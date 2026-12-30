import { useLocale } from "next-intl";
import Image from "next/image";
import { FadeIn } from "@/components/motion/fade-in";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";
import { formatAedFromFils } from "@/lib/utils";
import { DEMO_BUNDLES } from "../lib/demo-growth";

export function BundleOffersSection() {
  const locale = useLocale() === "ar" ? "ar" : "en";
  const isAr = locale === "ar";

  return (
    <section className="border-t border-border bg-sand-light/50 py-16 sm:py-24">
      <Container>
        <FadeIn className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
            {isAr ? "عروض الباقات" : "Bundle Offers"}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-espresso sm:text-4xl">
            {isAr ? "تنسيقات متكاملة بسعر مميز" : "Curated sets, elevated value."}
          </h2>
        </FadeIn>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {DEMO_BUNDLES.map((bundle, idx) => (
            <FadeIn key={bundle.id} delay={idx * 0.06}>
              <article className="grid h-full overflow-hidden rounded-sm border border-border bg-warm-white sm:grid-cols-[200px_1fr]">
                <div className="relative aspect-[4/3] sm:aspect-auto">
                  <Image
                    src={bundle.imageUrl}
                    alt={isAr ? bundle.titleAr : bundle.titleEn}
                    fill
                    sizes="(max-width: 640px) 100vw, 200px"
                    className="object-cover"
                  />
                  <span className="absolute start-3 top-3 rounded-sm bg-terracotta px-2 py-0.5 text-[10px] font-semibold uppercase text-warm-white">
                    -{bundle.discountPct}%
                  </span>
                </div>
                <div className="flex flex-col justify-between p-6">
                  <div>
                    <h3 className="font-serif text-2xl font-medium text-espresso">
                      {isAr ? bundle.titleAr : bundle.titleEn}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-espresso-soft">
                      {isAr ? bundle.descriptionAr : bundle.descriptionEn}
                    </p>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-lg font-semibold text-espresso">
                        {formatAedFromFils(bundle.bundleTotalFils, locale)}
                      </span>
                      <span className="text-xs text-muted-foreground line-through">
                        {formatAedFromFils(bundle.originalTotalFils, locale)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href={`/product/${bundle.productSlugs[0]}`}
                      className="inline-flex h-10 items-center rounded-sm bg-espresso px-5 text-xs font-medium text-warm-white hover:bg-espresso-soft"
                    >
                      {isAr ? "استكشف الباقة" : "Explore Set"}
                    </Link>
                    <Link
                      href={`/contact?product=${encodeURIComponent(bundle.titleEn)}`}
                      className="inline-flex h-10 items-center rounded-sm border border-espresso/30 px-4 text-xs font-medium text-espresso hover:bg-sand-light"
                    >
                      {isAr ? "تواصل للطلب" : "Contact to Order"}
                    </Link>
                  </div>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </Container>
    </section>
  );
}
