import crypto from "node:crypto";
import { z } from "zod";
import {
  calculateCartTotals,
  UAE_EMIRATES,
  type UaeEmirate,
} from "@/features/cart/lib/pricing";

export class OutOfStockError extends Error {
  constructor(public readonly sku: string) {
    super(`Insufficient stock for SKU ${sku}`);
    this.name = "OutOfStockError";
  }
}

export class CheckoutValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CheckoutValidationError";
  }
}

export const codCheckoutSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phoneNumber: z
    .string()
    .trim()
    .min(8)
    .max(20)
    .regex(/^\+?[0-9\s-]{8,20}$/, "Enter a valid phone number."),
  emirate: z.enum(UAE_EMIRATES),
  city: z.string().trim().min(2).max(80),
  area: z.string().trim().min(2).max(120),
  street: z.string().trim().min(2).max(180),
  building: z.string().trim().min(1).max(120),
  apartment: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  customerNote: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export type CodCheckoutInput = z.infer<typeof codCheckoutSchema>;

export function generateOrderNumber(now: Date = new Date()): string {
  const year = now.getUTCFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SW-${year}-${suffix}`;
}

/**
 * Atomically reserves stock for each cart line inside a DB transaction.
 * Because `updateMany` checks `stockQty: { gte: qty }` in the SQL WHERE clause,
 * PostgreSQL row locking guarantees the last unit cannot be oversold by two
 * concurrent requests.
 */
export async function decrementStockAtomically(
  tx: {
    productVariant: {
      updateMany: (args: {
        where: {
          id: string;
          isActive: boolean;
          stockQty: { gte: number };
        };
        data: { stockQty: { decrement: number } };
      }) => Promise<{ count: number }>;
    };
  },
  lines: { variantId: string; sku: string; quantity: number }[],
): Promise<void> {
  // Sort deterministically by variantId to avoid deadlocks under concurrency
  const sorted = [...lines].sort((a, b) =>
    a.variantId.localeCompare(b.variantId),
  );

  for (const line of sorted) {
    const result = await tx.productVariant.updateMany({
      where: {
        id: line.variantId,
        isActive: true,
        stockQty: { gte: line.quantity },
      },
      data: {
        stockQty: { decrement: line.quantity },
      },
    });

    if (result.count !== 1) {
      throw new OutOfStockError(line.sku);
    }
  }
}

export function computeOrderFinancials(params: {
  lines: { unitPriceFils: number; quantity: number }[];
  emirate: UaeEmirate;
  coupon: Parameters<typeof calculateCartTotals>[0]["coupon"];
}) {
  return calculateCartTotals({
    items: params.lines,
    emirate: params.emirate,
    coupon: params.coupon,
  });
}
