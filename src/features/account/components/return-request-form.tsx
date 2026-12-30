"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

export function ReturnRequestForm({ orderId }: { orderId: string }) {
  const t = useTranslations("account");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/account/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, reason }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to submit request.");
        return;
      }
      setDone(true);
      setReason("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <p className="rounded-sm border border-border bg-sand-light px-4 py-3 text-sm text-espresso">
        {t("returnSubmitted")}
      </p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-sm border border-border bg-white/80 p-6"
    >
      <h2 className="font-serif text-xl font-medium text-espresso">
        {t("requestReturn")}
      </h2>
      {error ? (
        <p className="rounded-sm border border-terracotta/40 bg-terracotta/10 px-3 py-2 text-xs text-espresso">
          {error}
        </p>
      ) : null}
      <label className="block text-xs font-medium text-espresso">
        {t("returnReason")} *
        <textarea
          required
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="mt-1.5 w-full rounded-sm border border-border bg-warm-white p-3 text-sm"
        />
      </label>
      <Button type="submit" disabled={loading}>
        {t("requestReturn")}
      </Button>
    </form>
  );
}
