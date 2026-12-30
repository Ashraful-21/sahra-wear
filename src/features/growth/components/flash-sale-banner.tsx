"use client";

import { Flame } from "lucide-react";
import { useLocale } from "next-intl";
import { useEffect, useState } from "react";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";

interface FlashSaleProps {
  titleEn: string;
  titleAr: string;
  discountPct: number;
  endsAt: string;
  href: string;
}

function getRemaining(endsAt: string) {
  const diff = Math.max(0, new Date(endsAt).getTime() - Date.now());
  const hours = Math.floor(diff / 3_600_000) % 24;
  const minutes = Math.floor(diff / 60_000) % 60;
  const seconds = Math.floor(diff / 1_000) % 60;
  return { hours, minutes, seconds };
}

export function FlashSaleBanner({ sale }: { sale: FlashSaleProps }) {
  const isAr = useLocale() === "ar";
  const [time, setTime] = useState<{
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  useEffect(() => {
    const tick = () => setTime(getRemaining(sale.endsAt));
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [sale.endsAt]);

  return (
    <section className="border-y border-terracotta/30 bg-terracotta text-warm-white">
      <Container className="flex flex-wrap items-center justify-between gap-4 py-4">
        <div className="flex items-center gap-3">
          <Flame className="h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold tracking-wide">
              {isAr ? sale.titleAr : sale.titleEn}
            </p>
            <p className="text-xs text-warm-white/85">
              {isAr
                ? `خصم إضافي ${sale.discountPct}% لفترة محدودة`
                : `Limited-time ${sale.discountPct}% savings on selected desert essentials.`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {time ? (
            <div
              dir="ltr"
              className="rounded-sm bg-espresso/30 px-3 py-1.5 font-mono text-xs font-semibold tracking-widest"
            >
              {String(time.hours).padStart(2, "0")}:
              {String(time.minutes).padStart(2, "0")}:
              {String(time.seconds).padStart(2, "0")}
            </div>
          ) : null}
          <Link
            href={sale.href}
            className="inline-flex h-9 items-center rounded-sm bg-warm-white px-4 text-xs font-semibold text-espresso transition-colors hover:bg-sand"
          >
            {isAr ? "تسوّق الآن" : "Shop Sale"}
          </Link>
        </div>
      </Container>
    </section>
  );
}
