import { describe, expect, it } from "vitest";
import {
  calculateBundleTotals,
  calculateRewardPointsEarned,
  generateGiftCardCode,
  generateReferralCode,
  getFlashSalePriceFils,
  isFlashSaleActive,
  rewardPointsToFils,
  validateGiftCardRedemption,
} from "./growth";

describe("growth & retention calculations (integer fils)", () => {
  it("evaluates flash sale window and calculates discounted price", () => {
    const sale = {
      discountPct: 20,
      startsAt: new Date("2026-12-01"),
      endsAt: new Date("2026-12-31"),
      isActive: true,
    };
    expect(isFlashSaleActive(sale, new Date("2026-12-15"))).toBe(true);
    expect(isFlashSaleActive(sale, new Date("2027-01-01"))).toBe(false);
    expect(getFlashSalePriceFils(50000, 20)).toBe(40000);
  });

  it("calculates bundle totals with discount percentage", () => {
    const res = calculateBundleTotals([69000, 18500], 15);
    expect(res.originalTotalFils).toBe(87500);
    expect(res.discountFils).toBe(13125);
    expect(res.bundleTotalFils).toBe(74375);
  });

  it("computes reward points earned and redemption value in fils", () => {
    expect(calculateRewardPointsEarned(69000)).toBe(69);
    expect(rewardPointsToFils(100)).toBe(1000); // 100 pts = 10 AED
  });

  it("validates gift card redemption and expiry", () => {
    const active = {
      balanceFils: 20000,
      expiresAt: new Date("2027-12-31"),
      isActive: true,
    };
    expect(
      validateGiftCardRedemption(active, 35000, new Date("2026-12-30")),
    ).toEqual({ valid: true, appliedFils: 20000 });

    const expired = { ...active, expiresAt: new Date("2020-01-01") };
    expect(
      validateGiftCardRedemption(expired, 5000, new Date("2026-12-30")).valid,
    ).toBe(false);
  });

  it("generates formatted referral and gift card codes", () => {
    expect(generateReferralCode("Noura")).toMatch(/^SW-NOURA-[0-9A-F]{4}$/);
    expect(generateGiftCardCode()).toMatch(/^SAHRA-[0-9A-F]{4}-[0-9A-F]{4}$/);
  });
});
