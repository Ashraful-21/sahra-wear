import { describe, expect, it } from "vitest";
import { CSV_TEMPLATE, parseProductCsv } from "./csv";
import { aedToFils } from "./schemas";

describe("admin CSV bulk upload parser", () => {
  it("parses the official CSV template and converts AED to integer fils", () => {
    const result = parseProductCsv(CSV_TEMPLATE);
    expect(result.missingHeaders).toEqual([]);
    expect(result.errors).toEqual([]);
    expect(result.rows).toHaveLength(1);
    const row = result.rows[0]!;
    expect(row.slug).toBe("desert-linen-dress");
    expect(row.priceFils).toBe(54000);
    expect(row.compareAtPriceFils).toBe(62000);
    expect(row.collectionSlugs).toEqual(["new-in", "summer"]);
    expect(row.stockQty).toBe(12);
    expect(row.isFeatured).toBe(true);
    expect(row.isActive).toBe(true);
  });

  it("reports missing required headers cleanly", () => {
    const result = parseProductCsv("slug,nameEn\nfoo,Bar");
    expect(result.missingHeaders.length).toBeGreaterThan(0);
    expect(result.rows).toHaveLength(0);
    expect(result.errors).toHaveLength(1);
  });

  it("reports invalid row fields without crashing valid rows", () => {
    const csv = [
      CSV_TEMPLATE.split("\n")[0],
      'valid-item,Valid Item,منتج صالح,Great modest piece.,قطعة محتشمة رائعة.,women-abaya,,SW-V-1,52,Sand,رملي,#E8DCC8,199.50,,5,,false,true',
      'bad slug,Bad Item,منتج,Too short,صغير,women-abaya,,SW-B-1,52,Sand,رملي,not-hex,-10,,0,,false,true',
    ].join("\n");

    const result = parseProductCsv(csv);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]!.priceFils).toBe(19950);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]!.rowNumber).toBe(3);
  });
});

describe("AED to integer fils conversion", () => {
  it("avoids floating point rounding drift", () => {
    expect(aedToFils(19.99)).toBe(1999);
    expect(aedToFils(100)).toBe(10000);
    expect(aedToFils(690.5)).toBe(69050);
  });
});
