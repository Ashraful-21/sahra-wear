import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { FadeIn } from "@/components/motion/fade-in";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";

interface HeroBannerData {
  titleEn: string;
  titleAr: string;
  subtitleEn: string | null;
  subtitleAr: string | null;
  ctaLabelEn: string | null;
  ctaLabelAr: string | null;
  ctaHref: string | null;
  imageUrl: string;
}

export function HeroSection({ banner }: { banner?: HeroBannerData | null }) {
  const t = useTranslations("hero");
  const locale = useLocale() === "ar" ? "ar" : "en";

  const title = banner
    ? locale === "ar"
      ? banner.titleAr
      : banner.titleEn
    : t("title");
  const description = banner
    ? (locale === "ar" ? banner.subtitleAr : banner.subtitleEn) ??
      t("description")
    : t("description");
  const primaryCta = banner
    ? (locale === "ar" ? banner.ctaLabelAr : banner.ctaLabelEn) ??
      t("primaryCta")
    : t("primaryCta");
  const primaryHref = banner?.ctaHref ?? "/collections/ramadan-eid";

  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-sand-light via-warm-white to-warm-white">
      {banner?.imageUrl ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15"
        >
          <Image
            src={banner.imageUrl}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-[-10%] h-80 w-80 rounded-full bg-sand/70 blur-3xl"
        />
      )}

      <Container className="relative py-20 sm:py-28 lg:py-32">
        <FadeIn className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
            {t("eyebrow")}
          </p>
          <h1 className="mt-5 font-serif text-4xl font-medium leading-[1.12] tracking-tight text-espresso sm:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-espresso-soft sm:text-lg">
            {description}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href={primaryHref}
              className="inline-flex h-12 items-center justify-center rounded-sm bg-espresso px-7 text-sm font-medium tracking-wide text-warm-white transition-colors hover:bg-espresso-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 focus-visible:ring-offset-warm-white"
            >
              {primaryCta}
            </Link>
            <Link
              href="/collections/new-in"
              className="inline-flex h-12 items-center justify-center rounded-sm border border-espresso/30 bg-warm-white/60 px-7 text-sm font-medium tracking-wide text-espresso transition-colors hover:bg-sand-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 focus-visible:ring-offset-warm-white"
            >
              {t("secondaryCta")}
            </Link>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
