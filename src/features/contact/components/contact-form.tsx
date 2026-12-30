"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

export function ContactForm({
  initialProductRef = "",
}: {
  initialProductRef?: string;
}) {
  const t = useTranslations("contact");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [productRef, setProductRef] = useState(initialProductRef);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setStatus("idle");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, productRef, message }),
      });
      if (!res.ok) {
        setStatus("error");
        return;
      }
      setStatus("success");
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-sm border border-border bg-white/80 p-6"
    >
      <h2 className="font-serif text-2xl font-medium text-espresso">
        {t("formTitle")}
      </h2>

      {status === "success" ? (
        <p
          role="status"
          className="rounded-sm border border-border bg-sand-light px-4 py-3 text-sm text-espresso"
        >
          {t("success")}
        </p>
      ) : null}

      {status === "error" ? (
        <p
          role="alert"
          className="rounded-sm border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-sm text-espresso"
        >
          {t("error")}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-medium text-espresso">
          {t("name")} *
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
          />
        </label>
        <label className="block text-xs font-medium text-espresso">
          {t("phone")} *
          <input
            required
            dir="ltr"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+971 50 123 4567"
            className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-medium text-espresso">
          {t("email")}
          <input
            dir="ltr"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
          />
        </label>
        <label className="block text-xs font-medium text-espresso">
          {t("productRef")}
          <input
            value={productRef}
            onChange={(e) => setProductRef(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
          />
        </label>
      </div>

      <label className="block text-xs font-medium text-espresso">
        {t("message")} *
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1.5 w-full rounded-sm border border-border bg-warm-white p-3 text-sm"
        />
      </label>

      <Button type="submit" size="lg" disabled={submitting} className="w-full">
        {submitting ? t("submitting") : t("submit")}
      </Button>
    </form>
  );
}
