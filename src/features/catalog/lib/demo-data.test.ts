import { describe, expect, it } from "vitest";
import {
  DEMO_CATEGORIES,
  DEMO_COLLECTIONS,
  DEMO_PRODUCTS,
  filterDemoProducts,
  getDemoProductDetailBySlug,
} from "./demo-data";

describe("demo catalog fallback data", () => {
  it("contains all required departments, collections, and bilingual products", () => {
    expect(DEMO_CATEGORIES.length).toBeGreaterThanOrEqual(15);
    expect(DEMO_COLLECTIONS).toHaveLength(5);
    expect(DEMO_PRODUCTS.length).toBeGreaterThanOrEqual(10);
  });

  it("filters demo products by department (including child categories)", () => {
    const women = filterDemoProducts({ categorySlug: "women", sort: "newest" });
    expect(women.products.length).toBeGreaterThan(0);
    expect(
      women.products.every((p) => p.categorySlug.startsWith("women-")),
    ).toBe(true);
  });

  it("supports bilingual English and Arabic search over demo products", () => {
    const en = filterDemoProducts({ q: "abaya", sort: "newest" });
    const ar = filterDemoProducts({ q: "عباية", sort: "newest" });
    expect(en.products.length).toBeGreaterThan(0);
    expect(ar.products.length).toBeGreaterThan(0);
  });

  it("returns PDP detail and related items for a valid demo slug", () => {
    const detail = getDemoProductDetailBySlug("sand-linen-open-abaya");
    expect(detail).not.toBeNull();
    expect(detail?.product.variants.length).toBeGreaterThan(0);
    expect(detail?.related.length).toBeGreaterThan(0);
  });
});
