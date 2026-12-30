import { Clock, Mail, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { ContactForm } from "@/features/contact/components/contact-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return {
    title: `${t("title")} — Sahra Wear`,
    description: t("subtitle"),
  };
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [t, raw] = await Promise.all([
    getTranslations("contact"),
    searchParams,
  ]);

  const product = Array.isArray(raw.product) ? raw.product[0] : raw.product;
  const sku = Array.isArray(raw.sku) ? raw.sku[0] : raw.sku;
  const initialRef = [product, sku].filter(Boolean).join(" / ");

  const waNumber = (
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "971501234567"
  ).replace(/[^\d]/g, "");
  const phone = process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "+971 50 123 4567";
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@sahrawear.ae";
  const greeting = initialRef
    ? `${t("whatsappGreeting")} (${initialRef})`
    : t("whatsappGreeting");
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(greeting)}`;

  return (
    <Container className="py-12 sm:py-16">
      <header className="mb-10 max-w-2xl">
        <h1 className="font-serif text-4xl font-medium tracking-tight text-espresso sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-espresso-soft sm:text-base">
          {t("subtitle")}
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          <div className="rounded-sm border border-border bg-sand-light/60 p-6">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-sm bg-espresso px-6 text-sm font-medium text-warm-white transition-colors hover:bg-espresso-soft"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t("whatsappCta")}
            </a>

            <div className="mt-6 space-y-4 text-sm text-espresso-soft">
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                    {t("phoneLabel")}
                  </p>
                  <a href={`tel:${phone}`} dir="ltr" className="hover:underline">
                    {phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                    {t("emailLabel")}
                  </p>
                  <a href={`mailto:${email}`} className="hover:underline">
                    {email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-espresso">
                    {t("hoursLabel")}
                  </p>
                  <p>{t("hoursValue")}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-sm border border-border bg-white/70 p-6">
            <h2 className="font-serif text-xl font-medium text-espresso">
              {t("deliveryNoteTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-espresso-soft">
              {t("deliveryNote")}
            </p>
          </div>
        </div>

        <ContactForm initialProductRef={initialRef} />
      </div>
    </Container>
  );
}
