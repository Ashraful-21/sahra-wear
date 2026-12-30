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
      className="fixed bottom-5 end-5 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-espresso px-4 text-xs font-medium text-warm-white shadow-lg transition-transform hover:scale-105 hover:bg-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">{t("whatsappCta")}</span>
    </a>
  );
}
