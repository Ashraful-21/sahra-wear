import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { Cormorant_Garamond, Inter, Tajawal } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { StoreAnalytics } from "@/components/analytics/store-analytics";
import { CartDrawer } from "@/features/cart/components/cart-drawer";
import { CartProvider } from "@/features/cart/components/cart-provider";
import { BottomNav } from "@/features/layout/components/bottom-nav";
import { SiteFooter } from "@/features/layout/components/site-footer";
import { SiteHeader } from "@/features/layout/components/site-header";
import { WhatsAppButton } from "@/features/layout/components/whatsapp-button";
import { getDirection, routing } from "@/i18n/routing";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-tajawal",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "metadata" });

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();
  const dir = getDirection(locale);

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${cormorant.variable} ${inter.variable} ${tajawal.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-warm-white pb-16 text-espresso antialiased lg:pb-0">
        <NextIntlClientProvider messages={messages}>
          <CartProvider>
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <CartDrawer />
            <WhatsAppButton />
            <BottomNav />
          </CartProvider>
        </NextIntlClientProvider>
        <StoreAnalytics />
      </body>
    </html>
  );
}
