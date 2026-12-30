import { extractVatFils } from "@/lib/utils";

/**
 * All monetary values are integer fils (1 AED = 100 fils).
 * Prices shown to UAE customers include 5% VAT.
 */
export const FREE_SHIPPING_THRESHOLD_FILS = 30000; // 300.00 AED
export const CENTRAL_EMIRATES_SHIPPING_FILS = 2000; // 20.00 AED (Dubai, Sharjah, Ajman)
export const OTHER_EMIRATES_SHIPPING_FILS = 3000; // 30.00 AED (Abu Dhabi, UAQ, RAK, Fujairah)

export const UAE_EMIRATES = [
  "ABU_DHABI",
  "DUBAI",
  "SHARJAH",
  "AJMAN",
  "UMM_AL_QUWAIN",
  "RAS_AL_KHAIMAH",
  "FUJAIRAH",
] as const;

export type UaeEmirate = (typeof UAE_EMIRATES)[number];

export interface PricingItem {
  unitPriceFils: number;
  quantity: number;
}

export interface CouponCandidate {
  id?: string;
  code: string;
  type: "PERCENTAGE" | "FIXED_FILS";
  value: number;
  minOrderFils: number | null;
  maxDiscountFils: number | null;
  usageLimit: number | null;
  usageCount: number;
  startsAt: Date | null;
  endsAt: Date | null;
  isActive: boolean;
}

export interface CartTotals {
  subtotalFils: number;
  discountFils: number;
  shippingFils: number;
  vatFils: number;
  totalFils: number;
  freeShippingThresholdFils: number;
  remainingForFreeShippingFils: number;
  couponError?: string;
}

export function getShippingFils(
  discountedSubtotalFils: number,
  emirate: UaeEmirate = "DUBAI",
): number {
  if (discountedSubtotalFils <= 0) return 0;
  if (discountedSubtotalFils >= FREE_SHIPPING_THRESHOLD_FILS) return 0;
  if (emirate === "DUBAI" || emirate === "SHARJAH" || emirate === "AJMAN") {
    return CENTRAL_EMIRATES_SHIPPING_FILS;
  }
  return OTHER_EMIRATES_SHIPPING_FILS;
}

export function validateCouponForSubtotal(
  coupon: CouponCandidate | null | undefined,
  subtotalFils: number,
  now: Date = new Date(),
): { valid: boolean; discountFils: number; error?: string } {
  if (!coupon) {
    return { valid: true, discountFils: 0 };
  }
  if (!coupon.isActive) {
    return { valid: false, discountFils: 0, error: "Coupon is no longer active." };
  }
  if (coupon.startsAt && now < coupon.startsAt) {
    return { valid: false, discountFils: 0, error: "Coupon is not active yet." };
  }
  if (coupon.endsAt && now > coupon.endsAt) {
    return { valid: false, discountFils: 0, error: "Coupon has expired." };
  }
  if (coupon.usageLimit !== null && coupon.usageCount >= coupon.usageLimit) {
    return {
      valid: false,
      discountFils: 0,
      error: "Coupon usage limit has been reached.",
    };
  }
  if (coupon.minOrderFils !== null && subtotalFils < coupon.minOrderFils) {
    return {
      valid: false,
      discountFils: 0,
      error: `Minimum order of AED ${(coupon.minOrderFils / 100).toFixed(0)} required for this coupon.`,
    };
  }

  let discount = 0;
  if (coupon.type === "PERCENTAGE") {
    discount = Math.round((subtotalFils * coupon.value) / 100);
  } else {
    discount = coupon.value;
  }

  if (coupon.maxDiscountFils !== null && discount > coupon.maxDiscountFils) {
    discount = coupon.maxDiscountFils;
  }

  if (discount > subtotalFils) {
    discount = subtotalFils;
  }

  return { valid: true, discountFils: Math.max(0, discount) };
}

/**
 * Authoritative server-side order total calculator.
 * All values are returned as integer fils.
 */
export function calculateCartTotals(params: {
  items: PricingItem[];
  emirate?: UaeEmirate;
  coupon?: CouponCandidate | null;
  now?: Date;
}): CartTotals {
  const subtotalFils = params.items.reduce(
    (sum, item) => sum + item.unitPriceFils * item.quantity,
    0,
  );

  const couponCheck = validateCouponForSubtotal(
    params.coupon,
    subtotalFils,
    params.now,
  );
  const discountFils = couponCheck.valid ? couponCheck.discountFils : 0;
  const discountedSubtotal = Math.max(0, subtotalFils - discountFils);

  const shippingFils = getShippingFils(discountedSubtotal, params.emirate);
  const remainingForFreeShippingFils = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_FILS - discountedSubtotal,
  );

  const totalFils = discountedSubtotal + shippingFils;
  // Extract the 5% VAT component from the VAT-inclusive total
  const vatFils = extractVatFils(totalFils);

  return {
    subtotalFils,
    discountFils,
    shippingFils,
    vatFils,
    totalFils,
    freeShippingThresholdFils: FREE_SHIPPING_THRESHOLD_FILS,
    remainingForFreeShippingFils,
    couponError: couponCheck.error,
  };
}
