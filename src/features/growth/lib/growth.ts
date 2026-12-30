import crypto from "node:crypto";

export interface FlashSaleCandidate {
  discountPct: number;
  startsAt: Date;
  endsAt: Date;
  isActive: boolean;
}

export function isFlashSaleActive(
  sale: FlashSaleCandidate,
  now: Date = new Date(),
): boolean {
  return sale.isActive && now >= sale.startsAt && now <= sale.endsAt;
}

export function getFlashSalePriceFils(
  priceFils: number,
  discountPct: number,
): number {
  if (priceFils <= 0 || discountPct <= 0) return Math.max(0, priceFils);
  const clamped = Math.min(90, discountPct);
  return Math.max(0, Math.round((priceFils * (100 - clamped)) / 100));
}

export function calculateBundleTotals(
  itemPricesFils: number[],
  discountPct: number,
): {
  originalTotalFils: number;
  discountFils: number;
  bundleTotalFils: number;
} {
  const originalTotalFils = itemPricesFils.reduce((sum, p) => sum + p, 0);
  const clamped = Math.min(70, Math.max(0, discountPct));
  const discountFils = Math.round((originalTotalFils * clamped) / 100);
  return {
    originalTotalFils,
    discountFils,
    bundleTotalFils: Math.max(0, originalTotalFils - discountFils),
  };
}

/**
 * Rewards policy:
 * - Earn 1 point per 10 AED spent (1000 fils)
 * - Redeem 10 points = 1 AED (100 fils) -> 1 point = 10 fils
 */
export function calculateRewardPointsEarned(orderTotalFils: number): number {
  if (orderTotalFils <= 0) return 0;
  return Math.floor(orderTotalFils / 1000);
}

export function rewardPointsToFils(points: number): number {
  if (!Number.isInteger(points) || points <= 0) return 0;
  return points * 10;
}

export interface GiftCardCandidate {
  balanceFils: number;
  expiresAt: Date | null;
  isActive: boolean;
}

export function validateGiftCardRedemption(
  card: GiftCardCandidate,
  requestedFils: number,
  now: Date = new Date(),
): { valid: boolean; appliedFils: number; error?: string } {
  if (!card.isActive) {
    return { valid: false, appliedFils: 0, error: "Gift card is inactive." };
  }
  if (card.expiresAt && now > card.expiresAt) {
    return { valid: false, appliedFils: 0, error: "Gift card has expired." };
  }
  if (card.balanceFils <= 0) {
    return { valid: false, appliedFils: 0, error: "Gift card has zero balance." };
  }
  const applied = Math.min(card.balanceFils, Math.max(0, requestedFils));
  return { valid: true, appliedFils: applied };
}

export function generateReferralCode(seed: string): string {
  const clean = seed
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 6);
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `SW-${clean || "VIP"}-${rand}`;
}

export function generateGiftCardCode(): string {
  const part1 = crypto.randomBytes(2).toString("hex").toUpperCase();
  const part2 = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `SAHRA-${part1}-${part2}`;
}
