"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Globe } from "lucide-react";

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("nav");

  const nextLocale = locale === "ar" ? "en" : "ar";

  function handleSwitch() {
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <button
      type="button"
      onClick={handleSwitch}
      aria-label={t("switchLanguageLabel")}
      className="inline-flex h-9 items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium tracking-wide text-espresso transition-colors hover:bg-sand-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
    >
      <Globe className="h-4 w-4" aria-hidden="true" />
      <span>{t("switchLanguage")}</span>
    </button>
  );
}
