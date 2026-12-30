import { describe, expect, it } from "vitest";
import {
  calculateCartTotals,
  CENTRAL_EMIRATES_SHIPPING_FILS,
  FREE_SHIPPING_THRESHOLD_FILS,
  OTHER_EMIRATES_SHIPPING_FILS,
  type CouponCandidate,
} from "./pricing";

const percentCoupon: CouponCandidate = {
  code: "WELCOME10",
  type: "PERCENTAGE",
  value: 10,
  minOrderFils: 20000,
  maxDiscountFils: 10000,
  usageLimit: 100,
  usageCount: 5,
  startsAt: null,
  endsAt: null,
  isActive: true,
};

describe("server pricing engine (totals, VAT, shipping, coupons)", () => {
  it("charges central emirate delivery below the 300 AED threshold", () => {
    const totals = calculateCartTotals({
      items: [{ unitPriceFils: 10500, quantity: 1 }],
      emirate: "DUBAI",
    });
    expect(totals.subtotalFils).toBe(10500);
    expect(totals.shippingFils).toBe(CENTRAL_EMIRATES_SHIPPING_FILS);
    expect(totals.totalFils).toBe(10500 + CENTRAL_EMIRATES_SHIPPING_FILS);
    expect(totals.remainingForFreeShippingFils).toBe(
      FREE_SHIPPING_THRESHOLD_FILS - 10500,
    );
    // 5% VAT extracted from VAT-inclusive total (12500 * 5 / 105 = 595)
    expect(totals.vatFils).toBe(595);
  });

  it("charges outer emirate delivery below the threshold", () => {
    const totals = calculateCartTotals({
      items: [{ unitPriceFils: 10000, quantity: 1 }],
      emirate: "ABU_DHABI",
    });
    expect(totals.shippingFils).toBe(OTHER_EMIRATES_SHIPPING_FILS);
  });

  it("grants free delivery at or above the 300 AED threshold", () => {
    const totals = calculateCartTotals({
      items: [{ unitPriceFils: 31500, quantity: 1 }],
      emirate: "FUJAIRAH",
    });
    expect(totals.shippingFils).toBe(0);
    expect(totals.remainingForFreeShippingFils).toBe(0);
    expect(totals.totalFils).toBe(31500);
    // 315.00 AED incl. 5% VAT -> exactly 15.00 AED (1500 fils) VAT
    expect(totals.vatFils).toBe(1500);
  });

  it("applies percentage coupon with maxDiscount cap and recomputes shipping", () => {
    const totals = calculateCartTotals({
      items: [{ unitPriceFils: 32000, quantity: 1 }],
      emirate: "DUBAI",
      coupon: percentCoupon,
    });
    // 10% of 32000 = 3200; discounted = 28800 (< 30000 threshold -> shipping applies)
    expect(totals.discountFils).toBe(3200);
    expect(totals.shippingFils).toBe(CENTRAL_EMIRATES_SHIPPING_FILS);
    expect(totals.totalFils).toBe(28800 + CENTRAL_EMIRATES_SHIPPING_FILS);
  });

  it("caps percentage coupon discount at maxDiscountFils", () => {
    const totals = calculateCartTotals({
      items: [{ unitPriceFils: 200000, quantity: 1 }],
      emirate: "DUBAI",
      coupon: percentCoupon,
    });
    expect(totals.discountFils).toBe(10000);
    expect(totals.shippingFils).toBe(0);
    expect(totals.totalFils).toBe(190000);
  });

  it("rejects coupon below minimum order amount", () => {
    const totals = calculateCartTotals({
      items: [{ unitPriceFils: 15000, quantity: 1 }],
      emirate: "DUBAI",
      coupon: percentCoupon,
    });
    expect(totals.discountFils).toBe(0);
    expect(totals.couponError).toContain("Minimum order");
  });

  it("rejects expired or exhausted fixed coupon", () => {
    const expired: CouponCandidate = {
      code: "OLD",
      type: "FIXED_FILS",
      value: 5000,
      minOrderFils: null,
      maxDiscountFils: null,
      usageLimit: 1,
      usageCount: 1,
      startsAt: null,
      endsAt: new Date("2020-01-01"),
      isActive: true,
    };
    const totals = calculateCartTotals({
      items: [{ unitPriceFils: 30000, quantity: 1 }],
      emirate: "DUBAI",
      coupon: expired,
      now: new Date("2026-12-30"),
    });
    expect(totals.discountFils).toBe(0);
    expect(totals.couponError).toBeDefined();
  });
});
