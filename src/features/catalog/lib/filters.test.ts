import { describe, expect, it } from "vitest";
import {
  buildProductJsonLd,
  parseCatalogFilters,
  sortProductCards,
  type ProductCardDto,
} from "./filters";

function makeProduct(overrides: Partial<ProductCardDto>): ProductCardDto {
  return {
    id: "p1",
    slug: "item",
    nameEn: "Item",
    nameAr: "منتج",
    descriptionEn: "Desc",
    descriptionAr: "وصف",
    categorySlug: "women",
    categoryNameEn: "Women",
    categoryNameAr: "النساء",
    isFeatured: false,
    minPriceFils: 10000,
    compareAtPriceFils: null,
    totalStock: 5,
    primaryImageUrl: null,
    primaryImageAltEn: "Item",
    primaryImageAltAr: "منتج",
    colors: [],
    sizes: [],
    variants: [],
    orderCount: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("catalog filters and sorting", () => {
  it("parses valid URL query parameters safely", () => {
    const parsed = parseCatalogFilters({
      q: "abaya",
      size: "52",
      color: "Sand",
      min: "100",
      max: "900",
      inStock: "true",
      sort: "price_asc",
    });
    expect(parsed).toEqual({
      q: "abaya",
      size: "52",
      color: "Sand",
      minAed: 100,
      maxAed: 900,
      inStock: true,
      sort: "price_asc",
    });
  });

  it("falls back to newest for unknown sort parameter", () => {
    expect(parseCatalogFilters({ sort: "invalid" }).sort).toBe("newest");
  });

  it("sorts product cards by price ascending, descending, and best selling", () => {
    const a = makeProduct({ id: "a", minPriceFils: 50000, orderCount: 1 });
    const b = makeProduct({ id: "b", minPriceFils: 20000, orderCount: 10 });
    expect(sortProductCards([a, b], "price_asc").map((p) => p.id)).toEqual([
      "b",
      "a",
    ]);
    expect(sortProductCards([a, b], "price_desc").map((p) => p.id)).toEqual([
      "a",
      "b",
    ]);
    expect(sortProductCards([a, b], "best_selling").map((p) => p.id)).toEqual([
      "b",
      "a",
    ]);
  });
});

describe("SEO structured data", () => {
  it("builds valid AED Product JSON-LD with stock availability", () => {
    const jsonLd = buildProductJsonLd({
      name: "Sand Linen Abaya",
      description: "Breathable open abaya.",
      url: "https://sahrawear.ae/en/product/sand-linen-abaya",
      sku: "SW-1",
      priceFils: 69000,
      inStock: true,
    });
    expect(jsonLd["@type"]).toBe("Product");
    expect(jsonLd.offers.priceCurrency).toBe("AED");
    expect(jsonLd.offers.price).toBe("690.00");
    expect(jsonLd.offers.availability).toBe("https://schema.org/InStock");
  });
});
