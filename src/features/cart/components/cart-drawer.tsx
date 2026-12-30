"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { isRtlLocale } from "@/i18n/routing";
import { formatAedFromFils } from "@/lib/utils";
import { useCart } from "./cart-provider";

export function CartDrawer() {
  const locale = useLocale() === "ar" ? "ar" : "en";
  const isRtl = isRtlLocale(locale);
  const t = useTranslations("cart");
  const {
    cart,
    drawerOpen,
    loading,
    error,
    closeDrawer,
    updateItemQty,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeDrawer();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, closeDrawer]);

  async function handleApplyCoupon(e: FormEvent) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const err = await applyCoupon(couponInput.trim());
    if (err) {
      setCouponMsg(err);
    } else {
      setCouponMsg(null);
      setCouponInput("");
    }
  }

  const items = cart?.items ?? [];
  const totals = cart?.totals;
  const freeThreshold = totals?.freeShippingThresholdFils ?? 30000;
  const remaining = totals?.remainingForFreeShippingFils ?? freeThreshold;
  const progressPct = Math.min(
    100,
    Math.round(((freeThreshold - remaining) / freeThreshold) * 100),
  );

  return (
    <AnimatePresence>
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label={t("title")}
        >
          <motion.button
            type="button"
            aria-label={t("close")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="absolute inset-0 bg-espresso/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ x: isRtl ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "-100%" : "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-warm-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="font-serif text-2xl font-medium text-espresso">
                {t("title")} ({cart?.itemCount ?? 0})
              </h2>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label={t("close")}
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm hover:bg-sand-light"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {items.length > 0 ? (
              <div className="border-b border-border bg-sand-light/60 px-5 py-3">
                <p className="text-xs font-medium text-espresso">
                  {remaining === 0
                    ? t("freeShippingUnlocked")
                    : t("freeShippingRemaining", {
                        amount: formatAedFromFils(remaining, locale),
                      })}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sand">
                  <div
                    className="h-full bg-terracotta transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            ) : null}

            {error ? (
              <p
                role="alert"
                className="mx-5 mt-3 rounded-sm border border-terracotta/40 bg-terracotta/10 px-3 py-2 text-xs text-espresso"
              >
                {error}
              </p>
            ) : null}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <h3 className="font-serif text-2xl text-espresso">
                    {t("emptyTitle")}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-espresso-soft">
                    {t("emptyDescription")}
                  </p>
                  <Button
                    variant="outline"
                    className="mt-6"
                    onClick={closeDrawer}
                  >
                    {t("continueShopping")}
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {items.map((item) => {
                    const name =
                      locale === "ar" ? item.productNameAr : item.productNameEn;
                    const color =
                      locale === "ar" ? item.colorNameAr : item.colorNameEn;
                    return (
                      <li key={item.id} className="flex gap-4 py-4">
                        <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-sm border border-border bg-sand-light">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <Link
                              href={`/product/${item.productSlug}`}
                              onClick={closeDrawer}
                              className="line-clamp-1 text-sm font-medium text-espresso hover:text-terracotta"
                            >
                              {name}
                            </Link>
                            <p className="mt-0.5 text-xs text-espresso-soft">
                              {item.size} / {color}
                            </p>
                            <p className="mt-1 text-xs font-semibold text-espresso">
                              {formatAedFromFils(item.lineTotalFils, locale)}
                            </p>
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-sm border border-border bg-white">
                              <button
                                type="button"
                                disabled={loading}
                                aria-label="Decrease quantity"
                                onClick={() =>
                                  updateItemQty(item.id, item.quantity - 1)
                                }
                                className="inline-flex h-7 w-7 items-center justify-center hover:bg-sand-light disabled:opacity-40"
                              >
                                <Minus className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <span className="min-w-[1.75rem] text-center text-xs font-medium">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                disabled={loading || item.quantity >= item.maxStock}
                                aria-label="Increase quantity"
                                onClick={() =>
                                  updateItemQty(item.id, item.quantity + 1)
                                }
                                className="inline-flex h-7 w-7 items-center justify-center hover:bg-sand-light disabled:opacity-40"
                              >
                                <Plus className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>

                            <button
                              type="button"
                              disabled={loading}
                              onClick={() => removeItem(item.id)}
                              aria-label={t("remove")}
                              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-terracotta"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t("remove")}</span>
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Totals */}
            {items.length > 0 && totals ? (
              <div className="space-y-4 border-t border-border bg-sand-light/40 px-5 py-4">
                {cart?.couponCode ? (
                  <div className="flex items-center justify-between rounded-sm border border-border bg-white px-3 py-1.5 text-xs">
                    <span className="font-mono font-semibold text-espresso">
                      {cart.couponCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeCoupon()}
                      className="text-terracotta hover:underline"
                    >
                      {t("removeCoupon")}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder={t("couponPlaceholder")}
                        className="h-9 flex-1 rounded-sm border border-border bg-white px-3 text-xs uppercase focus:border-terracotta focus:outline-none"
                      />
                      <Button type="submit" size="sm" variant="outline" disabled={loading}>
                        {t("applyCoupon")}
                      </Button>
                    </div>
                    {couponMsg ? (
                      <p className="text-[11px] text-terracotta-dark">
                        {couponMsg}
                      </p>
                    ) : null}
                  </form>
                )}

                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-espresso-soft">
                    <dt>{t("subtotal")}</dt>
                    <dd>{formatAedFromFils(totals.subtotalFils, locale)}</dd>
                  </div>
                  {totals.discountFils > 0 ? (
                    <div className="flex justify-between text-terracotta-dark">
                      <dt>{t("discount")}</dt>
                      <dd>-{formatAedFromFils(totals.discountFils, locale)}</dd>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-espresso-soft">
                    <dt>{t("shipping")}</dt>
                    <dd>
                      {totals.shippingFils === 0
                        ? t("free")
                        : formatAedFromFils(totals.shippingFils, locale)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-border pt-2 text-sm font-semibold text-espresso">
                    <dt>{t("total")}</dt>
                    <dd>{formatAedFromFils(totals.totalFils, locale)}</dd>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {t("vatIncluded")} ({formatAedFromFils(totals.vatFils, locale)})
                  </p>
                </dl>

                <Link
                  href="/checkout"
                  onClick={closeDrawer}
                  className="inline-flex h-12 w-full items-center justify-center rounded-sm bg-espresso text-sm font-medium tracking-wide text-warm-white transition-colors hover:bg-espresso-soft"
                >
                  {t("checkout")}
                </Link>
              </div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
