"use client";

import { Menu, Search, ShoppingBag, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Container } from "@/components/ui/container";
import { useCart } from "@/features/cart/components/cart-provider";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu } from "./mobile-menu";
import { SearchOverlay } from "./search-overlay";

export function SiteHeader() {
  const t = useTranslations("nav");
  const tBrand = useTranslations("brand");
  const { cart, openDrawer } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const bagCount = cart?.itemCount ?? 0;

  const navItems = [
    { href: "/category/women", label: t("women") },
    { href: "/category/men", label: t("men") },
    { href: "/category/kids", label: t("kids") },
    { href: "/category/accessories", label: t("accessories") },
    { href: "/collections/new-in", label: t("collections") },
    { href: "/collections/sale", label: t("sale") },
  ];

  return (
    <>
      <div className="border-b border-border bg-sand-light py-1.5 text-center text-xs tracking-wide text-espresso-soft">
        {tBrand("vatNote")}
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-warm-white/95 backdrop-blur">
        <Container className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t("menu")}
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-espresso hover:bg-sand-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <Link
              href="/"
              className="font-serif text-2xl font-semibold tracking-wider text-espresso"
            >
              {tBrand("name")}
            </Link>
          </div>

          <nav aria-label={tBrand("name")} className="hidden lg:block">
            <ul className="flex items-center gap-7">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm font-medium tracking-wide text-espresso-soft transition-colors hover:text-terracotta"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t("search")}
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-espresso transition-colors hover:bg-sand-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <Link
              href="/account/sign-in"
              aria-label={t("account")}
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-espresso transition-colors hover:bg-sand-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
            >
              <User className="h-4 w-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={t("bag")}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-sm text-espresso transition-colors hover:bg-sand-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {bagCount > 0 ? (
                <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-semibold text-warm-white">
                  {bagCount}
                </span>
              ) : null}
            </button>
          </div>
        </Container>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        navItems={navItems}
      />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
