"use client";

import { MessageCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/features/cart/components/cart-provider";
import { Link } from "@/i18n/navigation";
import { formatAedFromFils } from "@/lib/utils";
import { SizeGuideModal } from "./size-guide-modal";

export interface VariantDto {
  id: string;
  sku: string;
  size: string;
  colorNameEn: string;
  colorNameAr: string;
  colorHex: string;
  priceFils: number;
  compareAtPriceFils: number | null;
  stockQty: number;
}

export function VariantSelector({ variants }: { variants: VariantDto[] }) {
  const locale = useLocale() === "ar" ? "ar" : "en";
  const tCatalog = useTranslations("catalog");
  const tProduct = useTranslations("product");
  const tFooter = useTranslations("footer");
  const { addItem, loading, error } = useCart();

  const first = variants[0];
  const [selectedColor, setSelectedColor] = useState(first?.colorNameEn ?? "");
  const [selectedSize, setSelectedSize] = useState(first?.size ?? "");

  const uniqueColors = Array.from(
    new Map(
      variants.map((v) => [
        v.colorNameEn,
        { nameEn: v.colorNameEn, nameAr: v.colorNameAr, hex: v.colorHex },
      ]),
    ).values(),
  );

  const sizesForColor = Array.from(
    new Set(
      variants
        .filter((v) => !selectedColor || v.colorNameEn === selectedColor)
        .map((v) => v.size),
    ),
  );

  const activeVariant =
    variants.find(
      (v) => v.colorNameEn === selectedColor && v.size === selectedSize,
    ) ??
    variants.find((v) => v.colorNameEn === selectedColor) ??
    first;

  if (!activeVariant) {
    return null;
  }

  const onSale =
    activeVariant.compareAtPriceFils !== null &&
    activeVariant.compareAtPriceFils > activeVariant.priceFils;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline gap-3">
        <span className="text-2xl font-semibold text-espresso">
          {formatAedFromFils(activeVariant.priceFils, locale)}
        </span>
        {onSale && activeVariant.compareAtPriceFils ? (
          <span className="text-base text-muted-foreground line-through">
            {formatAedFromFils(activeVariant.compareAtPriceFils, locale)}
          </span>
        ) : null}
        <span className="text-xs text-muted-foreground">
          {tCatalog("vatIncluded")}
        </span>
      </div>

      {/* Colors */}
      <div>
        <p className="text-xs font-medium text-espresso">
          {tProduct("selectColor")}:{" "}
          <span className="text-espresso-soft">
            {locale === "ar"
              ? activeVariant.colorNameAr
              : activeVariant.colorNameEn}
          </span>
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2.5">
          {uniqueColors.map((color) => {
            const selected = color.nameEn === activeVariant.colorNameEn;
            return (
              <button
                key={color.nameEn}
                type="button"
                aria-label={locale === "ar" ? color.nameAr : color.nameEn}
                onClick={() => {
                  setSelectedColor(color.nameEn);
                  const match = variants.find(
                    (v) => v.colorNameEn === color.nameEn && v.size === selectedSize,
                  );
                  if (!match) {
                    const fallback = variants.find(
                      (v) => v.colorNameEn === color.nameEn,
                    );
                    if (fallback) setSelectedSize(fallback.size);
                  }
                }}
                className={`h-8 w-8 rounded-full border-2 p-0.5 transition-all ${
                  selected ? "border-espresso scale-105" : "border-transparent"
                }`}
              >
                <span
                  className="block h-full w-full rounded-full border border-espresso/20"
                  style={{ backgroundColor: color.hex }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Sizes */}
      <div>
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-espresso">
            {tProduct("selectSize")}
          </p>
          <SizeGuideModal />
        </div>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {sizesForColor.map((size) => {
            const v = variants.find(
              (item) =>
                item.colorNameEn === activeVariant.colorNameEn &&
                item.size === size,
            );
            const selected = size === activeVariant.size;
            const outOfStock = (v?.stockQty ?? 0) === 0;
            return (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`min-w-[3rem] rounded-sm border px-3.5 py-2 text-xs font-medium transition-colors ${
                  selected
                    ? "border-espresso bg-espresso text-warm-white"
                    : outOfStock
                      ? "border-border bg-sand-light/60 text-muted-foreground line-through"
                      : "border-border bg-white text-espresso hover:border-terracotta"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stock + SKU */}
      <div className="flex items-center justify-between text-xs text-espresso-soft">
        <span>
          {activeVariant.stockQty === 0
            ? tCatalog("outOfStock")
            : activeVariant.stockQty <= 5
              ? tCatalog("lowStock", { count: activeVariant.stockQty })
              : tCatalog("inStock")}
        </span>
        <span className="font-mono">
          {tProduct("sku")}: {activeVariant.sku}
        </span>
      </div>

      <div className="space-y-2.5">
        {error ? (
          <p
            role="alert"
            className="rounded-sm border border-terracotta/40 bg-terracotta/10 px-3 py-2 text-xs text-espresso"
          >
            {error}
          </p>
        ) : null}
        <Button
          size="lg"
          className="w-full"
          disabled={activeVariant.stockQty === 0 || loading}
          onClick={() => void addItem(activeVariant.id, 1)}
        >
          {activeVariant.stockQty === 0
            ? tCatalog("outOfStock")
            : loading
              ? tProduct("addingToBag")
              : tProduct("addToBag")}
        </Button>
        <Link
          href={`/contact?sku=${encodeURIComponent(activeVariant.sku)}`}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-sm border border-espresso/30 bg-transparent px-5 text-sm font-medium tracking-wide text-espresso transition-colors hover:bg-sand-light"
        >
          <MessageCircle className="h-4 w-4 text-terracotta" aria-hidden="true" />
          <span>{tFooter("contactToOrder")}</span>
        </Link>
      </div>
    </div>
  );
}
