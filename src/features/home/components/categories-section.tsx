import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { FadeIn } from "@/components/motion/fade-in";
import { Container } from "@/components/ui/container";
import { DEMO_DEPARTMENT_IMAGES } from "@/features/catalog/lib/demo-data";
import { Link } from "@/i18n/navigation";

const DEPARTMENTS = [
  { key: "women", slug: "women", swatch: "bg-sand" },
  { key: "men", slug: "men", swatch: "bg-[#D9C7AE]" },
  { key: "kids", slug: "kids", swatch: "bg-[#EFE7DA]" },
  { key: "accessories", slug: "accessories", swatch: "bg-[#C8A68B]" },
] as const;

export function CategoriesSection() {
  const t = useTranslations("categories");

  return (
    <section id="categories" className="py-16 sm:py-24">
      <Container>
        <FadeIn className="max-w-xl">
          <h2 className="font-serif text-3xl font-medium tracking-tight text-espresso sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-espresso-soft sm:text-base">
            {t("subtitle")}
          </p>
        </FadeIn>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DEPARTMENTS.map((dept, index) => (
            <FadeIn key={dept.key} delay={index * 0.06}>
              <Link
                href={`/category/${dept.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-sm border border-border bg-white/60 transition-colors hover:border-terracotta/50"
              >
                <div
                  className={`relative aspect-[4/5] w-full overflow-hidden ${dept.swatch} flex items-end p-5`}
                >
                  <Image
                    src={DEMO_DEPARTMENT_IMAGES[dept.key]}
                    alt={t(`${dept.key}.title`)}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-espresso/65 via-espresso/15 to-transparent"
                  />
                  <span className="relative z-10 font-serif text-2xl font-medium text-warm-white">
                    {t(`${dept.key}.title`)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <p className="text-sm leading-relaxed text-espresso-soft">
                    {t(`${dept.key}.description`)}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
                    {t("explore")}
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            </FadeIn>
          ))}
        </div>
      </Container>
    </section>
  );
}
