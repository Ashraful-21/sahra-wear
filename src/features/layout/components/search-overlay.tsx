"use client";

import { Search, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { formatAedFromFils } from "@/lib/utils";
import type { ProductCardDto } from "@/features/catalog/lib/filters";

export function SearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const locale = useLocale() === "ar" ? "ar" : "en";
  const t = useTranslations("search");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductCardDto[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!open || trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/catalog/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal },
        );
        if (res.ok) {
          const data = (await res.json()) as { results?: ProductCardDto[] };
          setResults(data.results ?? []);
        }
      } catch {
        // Ignore aborted requests
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  if (!open) return null;

  const displayedResults = query.trim().length < 2 ? [] : results;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    onClose();
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={t("title")}
    >
      <button
        type="button"
        aria-label={t("close")}
        onClick={onClose}
        className="absolute inset-0 bg-espresso/45 backdrop-blur-[2px]"
      />
      <div className="relative z-10 border-b border-border bg-warm-white shadow-lg">
        <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6">
          <form onSubmit={handleSubmit} className="flex items-center gap-3">
            <Search
              className="h-5 w-5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(e) => {
                const value = e.target.value;
                setQuery(value);
                if (value.trim().length < 2) {
                  setResults([]);
                }
              }}
              placeholder={t("placeholder")}
              className="h-11 flex-1 bg-transparent text-base text-espresso placeholder:text-muted-foreground focus:outline-none"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label={t("close")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm hover:bg-sand-light"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>

          {loading ? (
            <p className="mt-4 text-xs text-muted-foreground">…</p>
          ) : null}

          {displayedResults.length > 0 ? (
            <div className="mt-5 border-t border-border pt-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {displayedResults.slice(0, 6).map((item) => {
                  const name = locale === "ar" ? item.nameAr : item.nameEn;
                  return (
                    <Link
                      key={item.id}
                      href={`/product/${item.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-3 rounded-sm p-2 transition-colors hover:bg-sand-light"
                    >
                      <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-sm bg-sand">
                        {item.primaryImageUrl ? (
                          <Image
                            src={item.primaryImageUrl}
                            alt={name}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-espresso">
                          {name}
                        </p>
                        <p className="text-xs text-espresso-soft">
                          {formatAedFromFils(item.minPriceFils, locale)}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
              <div className="mt-4 text-end">
                <Link
                  href={`/search?q=${encodeURIComponent(query.trim())}`}
                  onClick={onClose}
                  className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta hover:underline"
                >
                  {t("viewAllResults")}
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
