import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { getInfoPage, INFO_PAGES } from "@/features/info/lib/pages";

export function generateStaticParams() {
  return INFO_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const page = getInfoPage(slug);
  if (!page) return { title: "Sahra Wear" };
  return {
    title: `${locale === "ar" ? page.titleAr : page.titleEn} — Sahra Wear`,
  };
}

export default async function InfoPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const page = getInfoPage(slug);
  if (!page) notFound();
  const isAr = locale === "ar";

  return (
    <Container className="max-w-3xl py-12 sm:py-20">
      <header className="border-b border-border pb-6">
        {page.isDraftLegal ? (
          <p className="mb-3 inline-block rounded-sm bg-sand px-3 py-1 text-xs font-medium text-espresso">
            {isAr
              ? "مسودة نص للمراجعة القانونية قبل الإطلاق"
              : "Draft text — please review before launch"}
          </p>
        ) : null}
        <h1 className="font-serif text-4xl font-medium tracking-tight text-espresso">
          {isAr ? page.titleAr : page.titleEn}
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">
          {isAr ? page.updatedAr : page.updatedEn}
        </p>
      </header>

      <div className="mt-8 space-y-8">
        {page.sections.map((section) => (
          <section key={section.headingEn}>
            <h2 className="font-serif text-2xl font-medium text-espresso">
              {isAr ? section.headingAr : section.headingEn}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-espresso-soft sm:text-base">
              {isAr ? section.bodyAr : section.bodyEn}
            </p>
          </section>
        ))}
      </div>
    </Container>
  );
}
