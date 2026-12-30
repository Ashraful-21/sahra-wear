import { describe, expect, it } from "vitest";
import { buildSalesVatReport } from "./reports";
import {
  canTransitionOrderStatus,
  getAllowedNextStatuses,
} from "./transitions";

describe("order lifecycle transitions", () => {
  it("allows moving from placed (CONFIRMED) to DELIVERED and REFUNDED", () => {
    expect(canTransitionOrderStatus("PENDING", "CONFIRMED")).toBe(true);
    expect(canTransitionOrderStatus("CONFIRMED", "PROCESSING")).toBe(true);
    expect(canTransitionOrderStatus("PROCESSING", "SHIPPED")).toBe(true);
    expect(canTransitionOrderStatus("SHIPPED", "DELIVERED")).toBe(true);
    expect(canTransitionOrderStatus("DELIVERED", "REFUNDED")).toBe(true);
  });

  it("blocks invalid backward or post-final transitions", () => {
    expect(canTransitionOrderStatus("DELIVERED", "PENDING")).toBe(false);
    expect(canTransitionOrderStatus("CANCELLED", "SHIPPED")).toBe(false);
    expect(getAllowedNextStatuses("REFUNDED")).toEqual([]);
  });
});

describe("sales and UAE 5% VAT report", () => {
  it("aggregates active orders and excludes cancelled orders", () => {
    const report = buildSalesVatReport([
      {
        status: "DELIVERED",
        subtotalFils: 21000,
        discountFils: 0,
        shippingFils: 2000,
        vatFils: 1095,
        totalFils: 23000,
      },
      {
        status: "CONFIRMED",
        subtotalFils: 31500,
        discountFils: 0,
        shippingFils: 0,
        vatFils: 1500,
        totalFils: 31500,
      },
      {
        status: "CANCELLED",
        subtotalFils: 50000,
        discountFils: 0,
        shippingFils: 0,
        vatFils: 2381,
        totalFils: 50000,
      },
    ]);

    expect(report.orderCount).toBe(2);
    expect(report.cancelledCount).toBe(1);
    expect(report.grossSalesFils).toBe(54500);
    expect(report.vatCollectedFils).toBe(2595);
    expect(report.netSalesExVatFils).toBe(51905);
    expect(report.totalShippingFils).toBe(2000);
  });
});
