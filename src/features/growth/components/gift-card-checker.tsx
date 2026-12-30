"use client";

import { useLocale } from "next-intl";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { formatAedFromFils } from "@/lib/utils";

export function GiftCardChecker() {
  const locale = useLocale() === "ar" ? "ar" : "en";
  const isAr = locale === "ar";
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    found?: boolean;
    balanceFils?: number;
    code?: string;
    error?: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/growth/gift-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as {
        found?: boolean;
        balanceFils?: number;
        code?: string;
        error?: string;
      };
      setResult(data);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-sm border border-border bg-white/80 p-6"
    >
      <h2 className="font-serif text-2xl font-medium text-espresso">
        {isAr ? "التحقق من رصيد بطاقة الهدية" : "Check Gift Card Balance"}
      </h2>
      <p className="text-xs text-espresso-soft">
        {isAr
          ? "جرّب الرمز التجريبي: SAHRA-GIFT-2026"
          : "Try demo code: SAHRA-GIFT-2026"}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          required
          dir="ltr"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="SAHRA-GIFT-2026"
          className="h-11 flex-1 rounded-sm border border-border bg-warm-white px-3 font-mono text-sm uppercase"
        />
        <Button type="submit" disabled={loading}>
          {isAr ? "تحقق" : "Check balance"}
        </Button>
      </div>
      {result?.found && result.balanceFils !== undefined ? (
        <p className="rounded-sm bg-sand-light px-4 py-3 text-sm font-medium text-espresso">
          {result.code}: {formatAedFromFils(result.balanceFils, locale)}
        </p>
      ) : null}
      {result && !result.found ? (
        <p className="rounded-sm border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-xs text-espresso">
          {result.error ?? (isAr ? "البطاقة غير موجودة." : "Gift card not found.")}
        </p>
      ) : null}
    </form>
  );
}
