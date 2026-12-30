"use client";

import { Eye, ShoppingBag } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useCart } from "@/features/cart/components/cart-provider";
import { Link } from "@/i18n/navigation";
import { formatAedFromFils } from "@/lib/utils";
import type { ProductCardDto } from "../lib/filters";

interface ProductCardProps {
  product: ProductCardDto;
  onQuickView?: (product: ProductCardDto) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const locale = useLocale() === "ar" ? "ar" : "en";
  const t = useTranslations("catalog");
  const { addItem, loading } = useCart();

  const name = locale === "ar" ? product.nameAr : product.nameEn;
  const alt =
    locale === "ar" ? product.primaryImageAltAr : product.primaryImageAltEn;
  const onSale =
    product.compareAtPriceFils !== null &&
    product.compareAtPriceFils > product.minPriceFils;
  const defaultVariant =
    product.variants.find((v) => v.stockQty > 0) ?? product.variants[0];

  return (
    <article className="group flex h-full flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-border bg-sand-light">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          {product.primaryImageUrl ? (
            <Image
              src={product.primaryImageUrl}
              alt={alt}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center p-5 text-center font-serif text-xl text-espresso/60">
              {name}
            </div>
          )}
        </Link>

        {onSale ? (
          <span className="absolute start-3 top-3 rounded-sm bg-terracotta px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-warm-white">
            {t("saleBadge")}
          </span>
        ) : null}

        {product.totalStock === 0 ? (
          <span className="absolute end-3 top-3 rounded-sm bg-espresso/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-warm-white">
            {t("outOfStock")}
          </span>
        ) : null}

        <div className="absolute inset-x-2.5 bottom-2.5 flex gap-1.5 opacity-100 transition-all lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100">
          {defaultVariant && defaultVariant.stockQty > 0 ? (
            <button
              type="button"
              disabled={loading}
              onClick={() => void addItem(defaultVariant.id, 1)}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-sm bg-espresso text-[11px] font-medium text-warm-white shadow-sm transition-colors hover:bg-terracotta disabled:opacity-50"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("quickAdd")}</span>
            </button>
          ) : null}
          {onQuickView ? (
            <button
              type="button"
              aria-label={t("quickView")}
              onClick={() => onQuickView(product)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-warm-white/95 text-espresso shadow-sm transition-colors hover:bg-sand"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-between gap-1.5">
        <div>
          <Link
            href={`/product/${product.slug}`}
            className="line-clamp-1 text-sm font-medium text-espresso transition-colors hover:text-terracotta"
          >
            {name}
          </Link>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-sm font-semibold text-espresso">
              {formatAedFromFils(product.minPriceFils, locale)}
            </span>
            {onSale && product.compareAtPriceFils ? (
              <span className="text-xs text-muted-foreground line-through">
                {formatAedFromFils(product.compareAtPriceFils, locale)}
              </span>
            ) : null}
          </div>
        </div>

        {product.colors.length > 0 ? (
          <div className="flex items-center gap-1.5 pt-1">
            {product.colors.slice(0, 5).map((color) => (
              <span
                key={color.nameEn}
                title={locale === "ar" ? color.nameAr : color.nameEn}
                style={{ backgroundColor: color.hex }}
                className="h-3 w-3 rounded-full border border-espresso/20"
              />
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
