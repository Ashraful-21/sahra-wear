"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "@/i18n/navigation";

interface CatalogFiltersProps {
  availableSizes: string[];
  availableColors: { nameEn: string; nameAr: string; hex: string }[];
  totalCount: number;
}

export function CatalogFilters({
  availableSizes,
  availableColors,
  totalCount,
}: CatalogFiltersProps) {
  const locale = useLocale() === "ar" ? "ar" : "en";
  const t = useTranslations("catalog");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeSize = searchParams.get("size") ?? "";
  const activeColor = searchParams.get("color") ?? "";
  const activeMin = searchParams.get("min") ?? "";
  const activeMax = searchParams.get("max") ?? "";
  const activeInStock = searchParams.get("inStock") === "true";
  const activeSort = searchParams.get("sort") ?? "newest";

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (!value) params.delete(key);
      else params.set(key, value);
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function clearAll() {
    const q = searchParams.get("q");
    router.push(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname);
    setMobileOpen(false);
  }

  const controls = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-espresso">
          {t("filters")}
        </h2>
        <button
          type="button"
          onClick={clearAll}
          className="text-xs font-medium text-terracotta hover:underline"
        >
          {t("clearFilters")}
        </button>
      </div>

      {availableSizes.length > 0 ? (
        <div>
          <p className="text-xs font-medium text-espresso">{t("size")}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {availableSizes.map((size) => {
              const selected = activeSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => updateParams({ size: selected ? null : size })}
                  className={`rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? "border-espresso bg-espresso text-warm-white"
                      : "border-border bg-white text-espresso hover:border-terracotta"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {availableColors.length > 0 ? (
        <div>
          <p className="text-xs font-medium text-espresso">{t("color")}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {availableColors.map((color) => {
              const selected =
                activeColor.toLowerCase() === color.nameEn.toLowerCase();
              return (
                <button
                  key={color.nameEn}
                  type="button"
                  onClick={() =>
                    updateParams({ color: selected ? null : color.nameEn })
                  }
                  className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs transition-colors ${
                    selected
                      ? "border-espresso bg-sand text-espresso font-medium"
                      : "border-border bg-white text-espresso-soft hover:border-terracotta"
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-espresso/20"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>{locale === "ar" ? color.nameAr : color.nameEn}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div>
        <p className="text-xs font-medium text-espresso">{t("priceRange")}</p>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder={t("minPrice")}
            defaultValue={activeMin}
            onBlur={(e) => updateParams({ min: e.target.value || null })}
            className="h-9 rounded-sm border border-border bg-white px-2.5 text-xs"
          />
          <input
            type="number"
            min={0}
            placeholder={t("maxPrice")}
            defaultValue={activeMax}
            onBlur={(e) => updateParams({ max: e.target.value || null })}
            className="h-9 rounded-sm border border-border bg-white px-2.5 text-xs"
          />
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs font-medium text-espresso">
        <input
          type="checkbox"
          checked={activeInStock}
          onChange={(e) =>
            updateParams({ inStock: e.target.checked ? "true" : null })
          }
          className="h-4 w-4 accent-terracotta"
        />
        {t("inStockOnly")}
      </label>
    </div>
  );

  return (
    <>
      {/* Toolbar: count + mobile filter button + sort */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMobileOpen(true)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            {t("filters")}
          </Button>
          <p className="text-xs text-espresso-soft">
            {t("resultsCount", { count: totalCount })}
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-espresso-soft">
          <span>{t("sortBy")}</span>
          <select
            value={activeSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="h-9 rounded-sm border border-border bg-white px-2.5 text-xs font-medium text-espresso focus:border-terracotta focus:outline-none"
          >
            <option value="newest">{t("sortNewest")}</option>
            <option value="price_asc">{t("sortPriceAsc")}</option>
            <option value="price_desc">{t("sortPriceDesc")}</option>
            <option value="best_selling">{t("sortBestSelling")}</option>
          </select>
        </label>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block">{controls}</aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label={t("applyFilters")}
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-espresso/40"
          />
          <div className="absolute inset-y-0 start-0 flex w-80 max-w-[85vw] flex-col bg-warm-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-serif text-xl font-medium text-espresso">
                {t("filters")}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close filters"
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm hover:bg-sand-light"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{controls}</div>
            <Button onClick={() => setMobileOpen(false)} className="mt-4 w-full">
              {t("applyFilters")}
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}
