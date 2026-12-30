"use client";

import { useState } from "react";
import type { ProductCardDto } from "../lib/filters";
import { ProductCard } from "./product-card";
import { QuickViewModal } from "./quick-view-modal";

export function ProductGrid({
  products,
  columns = 4,
}: {
  products: ProductCardDto[];
  columns?: 3 | 4;
}) {
  const [quickViewProduct, setQuickViewProduct] =
    useState<ProductCardDto | null>(null);

  const gridClass =
    columns === 3
      ? "grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-3"
      : "grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4";

  return (
    <>
      <div className={gridClass}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onQuickView={setQuickViewProduct}
          />
        ))}
      </div>
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
