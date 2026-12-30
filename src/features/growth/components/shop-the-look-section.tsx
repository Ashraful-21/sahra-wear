import { ArrowRight } from "lucide-react";
import { useLocale } from "next-intl";
import Image from "next/image";
import { FadeIn } from "@/components/motion/fade-in";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";
import { DEMO_LOOKS } from "../lib/demo-growth";

export function ShopTheLookSection() {
  const isAr = useLocale() === "ar";

  return (
    <section className="border-t border-border py-16 sm:py-24">
      <Container>
        <FadeIn className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
            {isAr ? "تسوّق الإطلالة" : "Shop the Look"}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-espresso sm:text-4xl">
            {isAr ? "إطلالات مختارة من دار صحرا وير" : "Styled head to toe."}
          </h2>
        </FadeIn>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {DEMO_LOOKS.map((look, idx) => (
            <FadeIn key={look.id} delay={idx * 0.06}>
              <article className="overflow-hidden rounded-sm border border-border bg-white/70">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={look.imageUrl}
                    alt={isAr ? look.titleAr : look.titleEn}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-serif text-2xl font-medium text-espresso">
                    {isAr ? look.titleAr : look.titleEn}
                  </h3>
                  <p className="mt-1 text-sm text-espresso-soft">
                    {isAr ? look.descriptionAr : look.descriptionEn}
                  </p>
                  <ul className="mt-4 divide-y divide-border border-t border-border">
                    {look.items.map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`/product/${item.slug}`}
                          className="flex items-center justify-between py-2.5 text-sm font-medium text-espresso transition-colors hover:text-terracotta"
                        >
                          <span>{isAr ? item.labelAr : item.labelEn}</span>
                          <ArrowRight
                            className="h-4 w-4 rtl:rotate-180"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </Container>
    </section>
  );
}
