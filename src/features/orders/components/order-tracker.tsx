"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ORDER_TIMELINE_STEPS } from "@/features/orders/lib/transitions";
import { Link } from "@/i18n/navigation";
import { formatAedFromFils } from "@/lib/utils";

interface TrackResult {
  orderNumber: string;
  status: string;
  totalFils: number;
  vatFils: number;
  placedAt: string;
  shippingEmirate: string;
  shippingCity: string;
  itemCount: number;
  paymentMethod: string;
  dispatch: {
    reference: string;
    instructionsEn: string;
    instructionsAr: string;
  };
}

export function OrderTracker() {
  const locale = useLocale() === "ar" ? "ar" : "en";
  const t = useTranslations("account");
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackResult | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, phone }),
      });
      const data = (await res.json()) as {
        order?: TrackResult;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setError(data.error ?? t("trackNotFound"));
        return;
      }
      setResult(data.order);
    } catch {
      setError(t("trackNotFound"));
    } finally {
      setLoading(false);
    }
  }

  const activeStepIdx = result
    ? ORDER_TIMELINE_STEPS.indexOf(
        result.status as (typeof ORDER_TIMELINE_STEPS)[number],
      )
    : -1;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-sm border border-border bg-white/80 p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <label className="block text-xs font-medium text-espresso">
          {t("orderNumber")}
          <input
            required
            dir="ltr"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="SW-2026-0001"
            className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm font-mono"
          />
        </label>
        <label className="block text-xs font-medium text-espresso">
          {t("phone")}
          <input
            required
            dir="ltr"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+971 50 123 4567"
            className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
          />
        </label>
        <Button type="submit" disabled={loading} className="h-11">
          {t("trackCta")}
        </Button>
      </form>

      {error ? (
        <p
          role="alert"
          className="rounded-sm border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-sm text-espresso"
        >
          {error}
        </p>
      ) : null}

      {result ? (
        <div className="space-y-6 rounded-sm border border-border bg-white/80 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="font-mono text-lg font-semibold text-espresso">
                {result.orderNumber}
              </p>
              <p className="text-xs text-espresso-soft">
                {result.shippingCity}, {result.shippingEmirate} •{" "}
                {formatAedFromFils(result.totalFils, locale)}
              </p>
            </div>
            <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold uppercase tracking-wide text-espresso">
              {result.status}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {ORDER_TIMELINE_STEPS.map((step, idx) => (
              <div key={step} className="text-center">
                <div
                  className={`mx-auto h-2 w-full rounded-full ${
                    activeStepIdx >= idx ? "bg-terracotta" : "bg-sand"
                  }`}
                />
                <p className="mt-2 text-[10px] font-medium uppercase tracking-wide text-espresso-soft">
                  {step}
                </p>
              </div>
            ))}
          </div>

          <p className="rounded-sm bg-sand-light/60 p-4 text-xs leading-relaxed text-espresso-soft">
            {locale === "ar"
              ? result.dispatch.instructionsAr
              : result.dispatch.instructionsEn}
          </p>

          <Link
            href="/contact"
            className="inline-block text-xs font-semibold text-terracotta hover:underline"
          >
            {t("needHelp")}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
