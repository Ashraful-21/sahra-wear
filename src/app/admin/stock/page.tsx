import { StockManager } from "@/features/admin/components/stock-manager";
import { requireStaffPage } from "@/features/auth/lib/guards";
import { STAFF_ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminStockPage() {
  await requireStaffPage(STAFF_ROLES);

  const variants = await prisma.productVariant.findMany({
    include: { product: { select: { nameEn: true } } },
    orderBy: [{ stockQty: "asc" }, { sku: "asc" }],
  });

  const rows = variants.map((v) => ({
    id: v.id,
    sku: v.sku,
    productNameEn: v.product.nameEn,
    size: v.size,
    colorNameEn: v.colorNameEn,
    priceFils: v.priceFils,
    stockQty: v.stockQty,
    lowStockThreshold: v.lowStockThreshold,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-espresso">
          Stock Management
        </h1>
        <p className="mt-1 text-sm text-espresso-soft">
          Adjust variant inventory and low-stock alert thresholds. Highlighted
          rows are at or below their threshold.
        </p>
      </div>
      <StockManager variants={rows} />
    </div>
  );
}
