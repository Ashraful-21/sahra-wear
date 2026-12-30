"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function NewsletterSection() {
  const t = useTranslations("home");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setStatus("idle");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="border-t border-border bg-espresso py-16 text-warm-white sm:py-20">
      <Container className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sand">
            {t("newsletterEyebrow")}
          </p>
          <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
            {t("newsletterTitle")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-sand/85">
            {t("newsletterDescription")}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md space-y-3"
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("newsletterPlaceholder")}
              className="h-12 flex-1 rounded-sm border border-sand/30 bg-warm-white/10 px-4 text-sm text-warm-white placeholder:text-sand/60 focus:border-sand focus:outline-none"
            />
            <Button
              type="submit"
              variant="secondary"
              size="lg"
              disabled={loading}
              className="shrink-0"
            >
              {t("newsletterCta")}
            </Button>
          </div>
          {status === "success" ? (
            <p role="status" className="text-xs text-sand">
              {t("newsletterSuccess")}
            </p>
          ) : null}
          {status === "error" ? (
            <p role="alert" className="text-xs text-[#F4B499]">
              {t("newsletterError")}
            </p>
          ) : null}
        </form>
      </Container>
    </section>
  );
}
