import { useTranslations } from "next-intl";
import { FadeIn } from "@/components/motion/fade-in";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";

const COLLECTIONS = [
  { key: "newIn", slug: "new-in" },
  { key: "ramadanEid", slug: "ramadan-eid" },
  { key: "nationalDay", slug: "national-day" },
  { key: "summer", slug: "summer" },
  { key: "sale", slug: "sale" },
] as const;

export function CollectionsSection() {
  const t = useTranslations("collections");

  return (
    <section
      id="collections"
      className="border-t border-border bg-sand-light/60 py-16 sm:py-24"
    >
      <Container>
        <FadeIn className="max-w-xl">
          <h2 className="font-serif text-3xl font-medium tracking-tight text-espresso sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-espresso-soft sm:text-base">
            {t("subtitle")}
          </p>
        </FadeIn>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {COLLECTIONS.map((col, index) => (
            <FadeIn key={col.key} delay={index * 0.05}>
              <Link
                href={`/collections/${col.slug}`}
                className="flex h-36 flex-col justify-end rounded-sm border border-border bg-warm-white p-5 transition-colors hover:border-terracotta/60 hover:bg-sand/40"
              >
                <span className="font-serif text-xl font-medium text-espresso">
                  {t(col.key)}
                </span>
              </Link>
            </FadeIn>
          ))}
        </div>
      </Container>
    </section>
  );
}
