"use client";

import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";

export function WhatsAppButton() {
  const t = useTranslations("contact");
  const waNumber = (
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "971501234567"
  ).replace(/[^\d]/g, "");
  const href = `https://wa.me/${waNumber}?text=${encodeURIComponent(t("whatsappGreeting"))}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("whatsappCta")}
      className="fixed bottom-20 end-4 z-40 inline-flex h-11 items-center gap-2 rounded-full bg-espresso px-3.5 text-xs font-medium text-warm-white shadow-lg transition-transform hover:scale-105 hover:bg-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta lg:bottom-5 lg:end-5 lg:h-12 lg:px-4"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">{t("whatsappCta")}</span>
    </a>
  );
}
