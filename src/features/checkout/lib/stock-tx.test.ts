import { describe, expect, it } from "vitest";
import { decrementStockAtomically, OutOfStockError } from "./cod-service";

/**
 * Simulates PostgreSQL row-level locking on `updateMany({ where: { stockQty: { gte } } })`.
 */
function createInMemoryVariantDb(initialStock: Record<string, number>) {
  const stock = { ...initialStock };
  return {
    getStock: (id: string) => stock[id] ?? 0,
    tx: {
      productVariant: {
        updateMany: async (args: {
          where: { id: string; isActive: boolean; stockQty: { gte: number } };
          data: { stockQty: { decrement: number } };
        }) => {
          const current = stock[args.where.id] ?? 0;
          if (!args.where.isActive || current < args.where.stockQty.gte) {
            return { count: 0 };
          }
          stock[args.where.id] = current - args.data.stockQty.decrement;
          return { count: 1 };
        },
      },
    },
  };
}

describe("atomic stock decrement inside checkout transaction", () => {
  it("prevents two concurrent orders from selling the last item twice", async () => {
    const db = createInMemoryVariantDb({ "var-1": 1 });
    const line = [{ variantId: "var-1", sku: "SW-LAST-1", quantity: 1 }];

    const [first, second] = await Promise.allSettled([
      decrementStockAtomically(db.tx, line),
      decrementStockAtomically(db.tx, line),
    ]);

    const fulfilled = [first, second].filter((r) => r.status === "fulfilled");
    const rejected = [first, second].filter((r) => r.status === "rejected");

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect((rejected[0] as PromiseRejectedResult).reason).toBeInstanceOf(
      OutOfStockError,
    );
    expect(db.getStock("var-1")).toBe(0);
  });

  it("throws OutOfStockError when requested quantity exceeds stock", async () => {
    const db = createInMemoryVariantDb({ "var-2": 2 });
    await expect(
      decrementStockAtomically(db.tx, [
        { variantId: "var-2", sku: "SW-2", quantity: 3 },
      ]),
    ).rejects.toBeInstanceOf(OutOfStockError);
    expect(db.getStock("var-2")).toBe(2);
  });
});
