"use client";

import { Grid2X2, Home, Search, ShoppingBag, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCart } from "@/features/cart/components/cart-provider";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Sticky mobile-first bottom navigation bar for fewer-tap shopping.
 * Hidden on desktop (`lg:hidden`).
 */
export function BottomNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const { cart, openDrawer } = useCart();
  const bagCount = cart?.itemCount ?? 0;

  const isHome = pathname === "/";
  const isShop =
    pathname.startsWith("/category") || pathname.startsWith("/collections");
  const isSearch = pathname.startsWith("/search");
  const isAccount = pathname.startsWith("/account");

  return (
    <nav
      aria-label={t("shop")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-warm-white/95 backdrop-blur lg:hidden"
    >
      <div className="grid h-16 grid-cols-5 items-center">
        <Link
          href="/"
          className={cn(
            "flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
            isHome ? "text-terracotta" : "text-espresso-soft",
          )}
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span>{t("home")}</span>
        </Link>

        <Link
          href="/category/women"
          className={cn(
            "flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
            isShop ? "text-terracotta" : "text-espresso-soft",
          )}
        >
          <Grid2X2 className="h-5 w-5" aria-hidden="true" />
          <span>{t("shop")}</span>
        </Link>

        <Link
          href="/search"
          className={cn(
            "flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
            isSearch ? "text-terracotta" : "text-espresso-soft",
          )}
        >
          <Search className="h-5 w-5" aria-hidden="true" />
          <span>{t("search")}</span>
        </Link>

        <button
          type="button"
          onClick={openDrawer}
          className="relative flex flex-col items-center justify-center gap-1 text-[10px] font-medium text-espresso-soft"
        >
          <span className="relative">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {bagCount > 0 ? (
              <span className="absolute -end-2 -top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-terracotta px-1 text-[9px] font-semibold text-warm-white">
                {bagCount}
              </span>
            ) : null}
          </span>
          <span>{t("bag")}</span>
        </button>

        <Link
          href="/account"
          className={cn(
            "flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
            isAccount ? "text-terracotta" : "text-espresso-soft",
          )}
        >
          <User className="h-5 w-5" aria-hidden="true" />
          <span>{t("account")}</span>
        </Link>
      </div>
    </nav>
  );
}
