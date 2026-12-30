import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formats an integer amount in fils (1 AED = 100 fils) for display.
 * Prices in Sahra Wear are stored VAT-inclusive (5% UAE VAT).
 */
export function formatAedFromFils(
  fils: number,
  locale: "en" | "ar" = "en",
): string {
  const amount = fils / 100;
  return new Intl.NumberFormat(locale === "ar" ? "ar-AE" : "en-AE", {
    style: "currency",
    currency: "AED",
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Extracts the 5% UAE VAT component from a VAT-inclusive total stored in integer fils.
 * Formula: vat = round(grossTotal * 5 / 105).
 */
export function extractVatFils(vatInclusiveFils: number): number {
  if (!Number.isInteger(vatInclusiveFils) || vatInclusiveFils <= 0) {
    return 0;
  }
  return Math.round((vatInclusiveFils * 5) / 105);
}
