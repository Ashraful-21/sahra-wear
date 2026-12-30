"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/features/cart/components/cart-provider";
import { UAE_EMIRATES, type UaeEmirate } from "@/features/cart/lib/pricing";
import { Link, useRouter } from "@/i18n/navigation";
import { formatAedFromFils } from "@/lib/utils";

export function CheckoutForm() {
  const locale = useLocale() === "ar" ? "ar" : "en";
  const t = useTranslations("checkout");
  const tCart = useTranslations("cart");
  const router = useRouter();
  const { cart, refreshCart, applyCoupon, removeCoupon } = useCart();

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [emirate, setEmirate] = useState<UaeEmirate>("DUBAI");
  const [city, setCity] = useState("Dubai");
  const [area, setArea] = useState("");
  const [street, setStreet] = useState("");
  const [building, setBuilding] = useState("");
  const [apartment, setApartment] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponErr, setCouponErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleEmirateChange(nextEmirate: UaeEmirate) {
    setEmirate(nextEmirate);
    await refreshCart(nextEmirate);
  }

  async function handleCoupon(event: FormEvent) {
    event.preventDefault();
    if (!couponInput.trim()) return;
    const msg = await applyCoupon(couponInput.trim());
    setCouponErr(msg);
    if (!msg) setCouponInput("");
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout/cod", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phoneNumber,
          emirate,
          city,
          area,
          street,
          building,
          apartment,
          customerNote,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        code?: string;
        order?: { orderNumber: string };
      };

      if (!res.ok || !data.ok || !data.order) {
        setError(
          data.code === "OUT_OF_STOCK"
            ? t("errorOutOfStock")
            : data.error ?? t("errorGeneric"),
        );
        await refreshCart(emirate);
        return;
      }

      await refreshCart(emirate);
      router.push(`/checkout/success/${data.order.orderNumber}`);
    } catch {
      setError(t("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  }

  const items = cart?.items ?? [];
  const totals = cart?.totals;

  if (items.length === 0) {
    return (
      <div className="rounded-sm border border-border bg-white/70 px-6 py-16 text-center">
        <p className="text-sm text-espresso-soft">{t("emptyCart")}</p>
        <Link
          href="/collections/new-in"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-sm bg-espresso px-6 text-sm font-medium text-warm-white hover:bg-espresso-soft"
        >
          {tCart("continueShopping")}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <form onSubmit={handleSubmit} className="space-y-8">
        {error ? (
          <p
            role="alert"
            className="rounded-sm border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-sm text-espresso"
          >
            {error}
          </p>
        ) : null}

        <section className="space-y-4 rounded-sm border border-border bg-white/80 p-6">
          <h2 className="font-serif text-2xl font-medium text-espresso">
            {t("contactHeading")}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-medium text-espresso">
              {t("fullName")} *
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
              />
            </label>
            <label className="block text-xs font-medium text-espresso">
              {t("phoneNumber")} *
              <input
                required
                dir="ltr"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+971 50 123 4567"
                className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
              />
            </label>
            <label className="block text-xs font-medium text-espresso">
              {t("emirate")} *
              <select
                required
                value={emirate}
                onChange={(e) =>
                  void handleEmirateChange(e.target.value as UaeEmirate)
                }
                className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
              >
                {UAE_EMIRATES.map((em) => (
                  <option key={em} value={em}>
                    {t(`emirates.${em}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-medium text-espresso">
              {t("city")} *
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
              />
            </label>
            <label className="block text-xs font-medium text-espresso">
              {t("area")} *
              <input
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
              />
            </label>
            <label className="block text-xs font-medium text-espresso">
              {t("street")} *
              <input
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
              />
            </label>
            <label className="block text-xs font-medium text-espresso">
              {t("building")} *
              <input
                required
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
              />
            </label>
            <label className="block text-xs font-medium text-espresso">
              {t("apartment")}
              <input
                value={apartment}
                onChange={(e) => setApartment(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
              />
            </label>
          </div>

          <label className="block text-xs font-medium text-espresso">
            {t("deliveryNote")}
            <textarea
              rows={2}
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              className="mt-1.5 w-full rounded-sm border border-border bg-warm-white p-3 text-sm"
            />
          </label>
        </section>

        <section className="rounded-sm border border-border bg-white/80 p-6">
          <h2 className="font-serif text-2xl font-medium text-espresso">
            {t("paymentHeading")}
          </h2>
          <div className="mt-4 rounded-sm border border-espresso bg-sand-light/60 p-4">
            <p className="text-sm font-semibold text-espresso">
              {t("codTitle")}
            </p>
            <p className="mt-1 text-xs text-espresso-soft">
              {t("codDescription")}
            </p>
          </div>
        </section>

        <Button type="submit" size="lg" disabled={submitting} className="w-full">
          {submitting ? t("placingOrder") : t("placeOrder")}
        </Button>
      </form>

      {/* Summary */}
      <aside className="h-fit space-y-5 rounded-sm border border-border bg-sand-light/40 p-6">
        <h2 className="font-serif text-2xl font-medium text-espresso">
          {t("orderSummary")}
        </h2>

        <ul className="divide-y divide-border text-sm">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 py-3">
              <div>
                <p className="font-medium text-espresso">
                  {locale === "ar" ? item.productNameAr : item.productNameEn}
                </p>
                <p className="text-xs text-espresso-soft">
                  {item.size} /{" "}
                  {locale === "ar" ? item.colorNameAr : item.colorNameEn} ×{" "}
                  {item.quantity}
                </p>
              </div>
              <span className="shrink-0 font-medium text-espresso">
                {formatAedFromFils(item.lineTotalFils, locale)}
              </span>
            </li>
          ))}
        </ul>

        {cart?.couponCode ? (
          <div className="flex items-center justify-between rounded-sm border border-border bg-white px-3 py-2 text-xs">
            <span className="font-mono font-semibold">{cart.couponCode}</span>
            <button
              type="button"
              onClick={() => void removeCoupon()}
              className="text-terracotta hover:underline"
            >
              {tCart("removeCoupon")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleCoupon} className="space-y-1.5">
            <div className="flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder={tCart("couponPlaceholder")}
                className="h-9 flex-1 rounded-sm border border-border bg-white px-3 text-xs uppercase"
              />
              <Button type="submit" size="sm" variant="outline">
                {tCart("applyCoupon")}
              </Button>
            </div>
            {couponErr ? (
              <p className="text-[11px] text-terracotta-dark">{couponErr}</p>
            ) : null}
          </form>
        )}

        {totals ? (
          <dl className="space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-espresso-soft">
              <dt>{tCart("subtotal")}</dt>
              <dd>{formatAedFromFils(totals.subtotalFils, locale)}</dd>
            </div>
            {totals.discountFils > 0 ? (
              <div className="flex justify-between text-terracotta-dark">
                <dt>{tCart("discount")}</dt>
                <dd>-{formatAedFromFils(totals.discountFils, locale)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between text-espresso-soft">
              <dt>{tCart("shipping")}</dt>
              <dd>
                {totals.shippingFils === 0
                  ? tCart("free")
                  : formatAedFromFils(totals.shippingFils, locale)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-semibold text-espresso">
              <dt>{tCart("total")}</dt>
              <dd>{formatAedFromFils(totals.totalFils, locale)}</dd>
            </div>
            <p className="text-xs text-muted-foreground">
              {tCart("vatIncluded")} ({formatAedFromFils(totals.vatFils, locale)})
            </p>
          </dl>
        ) : null}
      </aside>
    </div>
  );
}
