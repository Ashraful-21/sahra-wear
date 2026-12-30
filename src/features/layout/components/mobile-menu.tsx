"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect } from "react";
import { Link } from "@/i18n/navigation";
import { isRtlLocale } from "@/i18n/routing";
import { LanguageSwitcher } from "./language-switcher";

interface NavItem {
  href: string;
  label: string;
}

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  navItems: NavItem[];
}

export function MobileMenu({ open, onClose, navItems }: MobileMenuProps) {
  const t = useTranslations("nav");
  const tBrand = useTranslations("brand");
  const locale = useLocale();
  const isRtl = isRtlLocale(locale);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t("menu")}
        >
          <motion.button
            type="button"
            aria-label={t("closeMenu")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-espresso/40 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ x: isRtl ? "100%" : "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "100%" : "-100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 start-0 flex w-80 max-w-[85vw] flex-col bg-warm-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <span className="font-serif text-xl font-semibold tracking-wide text-espresso">
                {tBrand("name")}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label={t("closeMenu")}
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-espresso hover:bg-sand-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-5 py-6">
              <ul className="space-y-1">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className="block rounded-sm px-3 py-3 text-base font-medium text-espresso transition-colors hover:bg-sand-light"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="border-t border-border px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <LanguageSwitcher />
                <Link
                  href="/account/sign-in"
                  onClick={onClose}
                  className="text-sm font-medium text-terracotta hover:underline"
                >
                  {t("account")}
                </Link>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                {tBrand("vatNote")}
              </p>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
