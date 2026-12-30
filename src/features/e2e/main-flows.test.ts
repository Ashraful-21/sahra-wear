import { describe, expect, it } from "vitest";
import { evaluateRoleGuard } from "@/features/auth/lib/role-guard";
import { calculateCartTotals } from "@/features/cart/lib/pricing";
import { filterDemoProducts } from "@/features/catalog/lib/demo-data";
import { buildSalesVatReport } from "@/features/orders/lib/reports";
import { canTransitionOrderStatus } from "@/features/orders/lib/transitions";
import { ROLES, STAFF_ROLES } from "@/lib/permissions";

describe("end-to-end main storefront & admin flows", () => {
  it("runs discovery -> pricing -> VAT -> order lifecycle -> VAT report", () => {
    // 1. Customer finds product in Arabic and English
    const enSearch = filterDemoProducts({ q: "abaya", sort: "newest" });
    const arSearch = filterDemoProducts({ q: "عباية", sort: "newest" });
    expect(enSearch.products.length).toBeGreaterThan(0);
    expect(arSearch.products.length).toBeGreaterThan(0);

    const product = enSearch.products[0]!;
    const variant = product.variants[0]!;

    // 2. Server calculates totals, coupon, free shipping, and 5% VAT
    const totals = calculateCartTotals({
      items: [{ unitPriceFils: variant.priceFils, quantity: 1 }],
      emirate: "DUBAI",
      coupon: {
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
    });
    expect(totals.totalFils).toBeGreaterThan(0);
    expect(totals.discountFils).toBe(Math.round(variant.priceFils * 0.1));
    expect(totals.vatFils).toBe(Math.round((totals.totalFils * 5) / 105));

    // 3. Order moves from CONFIRMED -> PROCESSING -> SHIPPED -> DELIVERED
    expect(canTransitionOrderStatus("CONFIRMED", "PROCESSING")).toBe(true);
    expect(canTransitionOrderStatus("PROCESSING", "SHIPPED")).toBe(true);
    expect(canTransitionOrderStatus("SHIPPED", "DELIVERED")).toBe(true);

    // 4. Sales & VAT report matches order figures
    const report = buildSalesVatReport([
      {
        status: "DELIVERED",
        subtotalFils: totals.subtotalFils,
        discountFils: totals.discountFils,
        shippingFils: totals.shippingFils,
        vatFils: totals.vatFils,
        totalFils: totals.totalFils,
      },
    ]);
    expect(report.grossSalesFils).toBe(totals.totalFils);
    expect(report.vatCollectedFils).toBe(totals.vatFils);

    // 5. RBAC blocks customer from admin, allows staff
    expect(evaluateRoleGuard(ROLES.CUSTOMER, true, STAFF_ROLES).allowed).toBe(
      false,
    );
    expect(evaluateRoleGuard(ROLES.SUPER_ADMIN, true, STAFF_ROLES).allowed).toBe(
      true,
    );
  });
});
