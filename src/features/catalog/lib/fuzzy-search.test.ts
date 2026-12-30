import { describe, expect, it } from "vitest";
import { fuzzyMatchesFields, normalizeSearchText } from "./fuzzy-search";

describe("bilingual typo-tolerant fuzzy search", () => {
  it("normalizes Arabic letter variants and diacritics", () => {
    expect(normalizeSearchText("عباية")).toBe(normalizeSearchText("عبايه"));
    expect(normalizeSearchText("كندورة")).toBe(normalizeSearchText("كندوره"));
    expect(normalizeSearchText("إماراتية")).toBe(normalizeSearchText("اماراتيه"));
  });

  it("matches English typos like abya, kandora, and sheila", () => {
    const abayaFields = ["Sand Linen Open Abaya", "عباية كتان", "Abaya"];
    expect(fuzzyMatchesFields("abya", abayaFields)).toBe(true);
    expect(fuzzyMatchesFields("abayas", abayaFields)).toBe(true);

    const kanduraFields = ["Classic Emirati Cotton Kandura", "كندورة"];
    expect(fuzzyMatchesFields("kandora", kanduraFields)).toBe(true);

    const sheylaFields = ["Terracotta Silk-Blend Sheyla", "شيلة"];
    expect(fuzzyMatchesFields("sheila", sheylaFields)).toBe(true);
  });

  it("matches Arabic spelling variations", () => {
    const fields = ["عباية كتان مفتوحة", "كندورة إماراتية"];
    expect(fuzzyMatchesFields("عبايه", fields)).toBe(true);
    expect(fuzzyMatchesFields("كندوره", fields)).toBe(true);
  });

  it("rejects unrelated queries", () => {
    expect(fuzzyMatchesFields("laptop", ["Sand Linen Open Abaya", "عباية"])).toBe(
      false,
    );
  });
});
