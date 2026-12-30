export interface ReportOrderInput {
  status: string;
  subtotalFils: number;
  discountFils: number;
  shippingFils: number;
  vatFils: number;
  totalFils: number;
}

export interface SalesVatReport {
  orderCount: number;
  grossSalesFils: number;
  totalDiscountFils: number;
  totalShippingFils: number;
  vatCollectedFils: number;
  netSalesExVatFils: number;
  cancelledCount: number;
}

/**
 * Computes an authoritative UAE sales & 5% VAT report using integer fils.
 * Excludes CANCELLED orders from revenue totals.
 */
export function buildSalesVatReport(orders: ReportOrderInput[]): SalesVatReport {
  let orderCount = 0;
  let cancelledCount = 0;
  let grossSalesFils = 0;
  let totalDiscountFils = 0;
  let totalShippingFils = 0;
  let vatCollectedFils = 0;

  for (const order of orders) {
    if (order.status === "CANCELLED") {
      cancelledCount++;
      continue;
    }
    orderCount++;
    grossSalesFils += order.totalFils;
    totalDiscountFils += order.discountFils;
    totalShippingFils += order.shippingFils;
    vatCollectedFils += order.vatFils;
  }

  return {
    orderCount,
    grossSalesFils,
    totalDiscountFils,
    totalShippingFils,
    vatCollectedFils,
    netSalesExVatFils: Math.max(0, grossSalesFils - vatCollectedFils),
    cancelledCount,
  };
}
