import { DEMO_PRODUCTS } from "@/features/catalog/lib/demo-data";
import type { CartDto, CartItemDto } from "./cart-server";
import {
  calculateCartTotals,
  type CouponCandidate,
  type UaeEmirate,
} from "./pricing";

export const DEMO_CART_STORAGE_KEY = "sahra-wear-demo-cart-v1";

export const DEMO_COUPONS: CouponCandidate[] = [
  {
    id: "demo-coupon-welcome10",
    code: "WELCOME10",
    type: "PERCENTAGE",
    value: 10,
    minOrderFils: 20000,
    maxDiscountFils: 10000,
    usageLimit: null,
    usageCount: 0,
    startsAt: null,
    endsAt: null,
    isActive: true,
  },
];

export interface StoredDemoCart {
  items: { variantId: string; quantity: number }[];
  couponCode: string | null;
}

export function readStoredDemoCart(): StoredDemoCart {
  if (typeof window === "undefined") {
    return { items: [], couponCode: null };
  }
  try {
    const raw = window.localStorage.getItem(DEMO_CART_STORAGE_KEY);
    if (!raw) return { items: [], couponCode: null };
    const parsed = JSON.parse(raw) as Partial<StoredDemoCart>;
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      couponCode:
        typeof parsed.couponCode === "string" ? parsed.couponCode : null,
    };
  } catch {
    return { items: [], couponCode: null };
  }
}

export function writeStoredDemoCart(state: StoredDemoCart): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEMO_CART_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function buildDemoCartDto(
  state: StoredDemoCart,
  emirate: UaeEmirate = "DUBAI",
): CartDto {
  const items: CartItemDto[] = [];

  for (const entry of state.items) {
    for (const product of DEMO_PRODUCTS) {
      const variant = product.variants.find((v) => v.id === entry.variantId);
      if (!variant) continue;
      items.push({
        id: `demo-item-${variant.id}`,
        variantId: variant.id,
        productId: product.id,
        productSlug: product.slug,
        productNameEn: product.nameEn,
        productNameAr: product.nameAr,
        imageUrl: product.primaryImageUrl,
        sku: variant.sku,
        size: variant.size,
        colorNameEn: variant.colorNameEn,
        colorNameAr: variant.colorNameAr,
        colorHex: variant.colorHex,
        unitPriceFils: variant.priceFils,
        lineTotalFils: variant.priceFils * entry.quantity,
        quantity: entry.quantity,
        maxStock: variant.stockQty,
      });
      break;
    }
  }

  const activeCode = state.couponCode;
  const coupon = activeCode
    ? DEMO_COUPONS.find((c) => c.code === activeCode.toUpperCase()) ?? null
    : null;

  const totals = calculateCartTotals({
    items: items.map((i) => ({
      unitPriceFils: i.unitPriceFils,
      quantity: i.quantity,
    })),
    emirate,
    coupon,
  });

  return {
    id: "demo-cart",
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
    couponCode: coupon && totals.discountFils > 0 ? coupon.code : state.couponCode,
    items,
    totals,
  };
}
