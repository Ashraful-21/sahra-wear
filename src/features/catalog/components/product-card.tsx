"use client";

import { Eye } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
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

  const name = locale === "ar" ? product.nameAr : product.nameEn;
  const alt =
    locale === "ar" ? product.primaryImageAltAr : product.primaryImageAltEn;
  const onSale =
    product.compareAtPriceFils !== null &&
    product.compareAtPriceFils > product.minPriceFils;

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

        {onQuickView ? (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="absolute inset-x-3 bottom-3 inline-flex h-9 items-center justify-center gap-1.5 rounded-sm bg-warm-white/95 text-xs font-medium text-espresso opacity-100 shadow-sm transition-all hover:bg-espresso hover:text-warm-white lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("quickView")}</span>
          </button>
        ) : null}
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
