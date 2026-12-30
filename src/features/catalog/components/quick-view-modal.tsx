"use client";

import { X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { formatAedFromFils } from "@/lib/utils";
import type { ProductCardDto } from "../lib/filters";

interface QuickViewModalProps {
  product: ProductCardDto | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const locale = useLocale() === "ar" ? "ar" : "en";
  const tCatalog = useTranslations("catalog");
  const tProduct = useTranslations("product");
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");

  useEffect(() => {
    if (!product) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  if (!product) return null;

  const name = locale === "ar" ? product.nameAr : product.nameEn;
  const desc = locale === "ar" ? product.descriptionAr : product.descriptionEn;
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={name}
    >
      <button
        type="button"
        aria-label={tProduct("closeZoom")}
        onClick={onClose}
        className="absolute inset-0 bg-espresso/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 grid w-full max-w-3xl overflow-hidden rounded-sm border border-border bg-warm-white shadow-2xl md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          aria-label={tProduct("closeZoom")}
          className="absolute end-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-warm-white/90 text-espresso hover:bg-sand"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="relative aspect-[4/5] bg-sand-light">
          {product.primaryImageUrl ? (
            <Image
              src={product.primaryImageUrl}
              alt={locale === "ar" ? product.primaryImageAltAr : product.primaryImageAltEn}
              fill
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center p-6 text-center font-serif text-2xl text-espresso/60">
              {name}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between p-6">
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-terracotta">
                {locale === "ar" ? product.categoryNameAr : product.categoryNameEn}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-espresso">
                {name}
              </h2>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-lg font-semibold text-espresso">
                  {formatAedFromFils(
                    activeVariant?.priceFils ?? product.minPriceFils,
                    locale,
                  )}
                </span>
                {activeVariant?.compareAtPriceFils ? (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatAedFromFils(activeVariant.compareAtPriceFils, locale)}
                  </span>
                ) : null}
                <span className="text-xs text-muted-foreground">
                  {tCatalog("vatIncluded")}
                </span>
              </div>
            </div>

            <p className="line-clamp-3 text-sm leading-relaxed text-espresso-soft">
              {desc}
            </p>

            {product.variants.length > 0 ? (
              <div>
                <p className="text-xs font-medium text-espresso">
                  {tProduct("selectSize")}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors ${
                        v.id === activeVariant?.id
                          ? "border-espresso bg-espresso text-warm-white"
                          : "border-border bg-white text-espresso hover:border-terracotta"
                      }`}
                    >
                      {v.size} — {locale === "ar" ? v.colorNameAr : v.colorNameEn}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-6 space-y-2.5">
            <Link
              href={`/product/${product.slug}`}
              onClick={onClose}
              className="inline-flex h-11 w-full items-center justify-center rounded-sm bg-espresso text-sm font-medium tracking-wide text-warm-white transition-colors hover:bg-espresso-soft"
            >
              {tProduct("viewFullDetails")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
