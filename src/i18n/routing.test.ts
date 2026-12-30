import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import ar from "../../messages/ar.json";
import { getDirection, isRtlLocale, routing } from "./routing";
import { extractVatFils } from "@/lib/utils";

function flattenKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      keys.push(...flattenKeys(value as Record<string, unknown>, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

describe("i18n routing and RTL", () => {
  it("supports en and ar locales with en default", () => {
    expect(routing.locales).toEqual(["en", "ar"]);
    expect(routing.defaultLocale).toBe("en");
  });

  it("maps direction correctly for LTR and RTL", () => {
    expect(getDirection("en")).toBe("ltr");
    expect(isRtlLocale("en")).toBe(false);
    expect(getDirection("ar")).toBe("rtl");
    expect(isRtlLocale("ar")).toBe(true);
  });

  it("keeps English and Arabic translation keys in parity", () => {
    expect(flattenKeys(ar)).toEqual(flattenKeys(en));
  });
});

describe("UAE 5% VAT fils math", () => {
  it("extracts 5% VAT from VAT-inclusive integer fils", () => {
    // 105.00 AED (10500 fils) includes exactly 5.00 AED (500 fils) VAT
    expect(extractVatFils(10500)).toBe(500);
    // Zero or negative totals return 0
    expect(extractVatFils(0)).toBe(0);
    expect(extractVatFils(-100)).toBe(0);
  });
});
