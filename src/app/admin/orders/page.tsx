import { OrdersManager } from "@/features/admin/components/orders-manager";
import { requireStaffPage } from "@/features/auth/lib/guards";
import type { OrderLifecycleStatus } from "@/features/orders/lib/transitions";
import { STAFF_ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminOrdersPage() {
  await requireStaffPage(STAFF_ROLES);

  const orders = await prisma.order.findMany({
    orderBy: { placedAt: "desc" },
    take: 100,
  });

  const rows = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status as OrderLifecycleStatus,
    shippingName: o.shippingName,
    shippingPhone: o.shippingPhone,
    shippingEmirate: o.shippingEmirate,
    totalFils: o.totalFils,
    vatFils: o.vatFils,
    placedAt: o.placedAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-espresso">
          Orders
        </h1>
        <p className="mt-1 text-sm text-espresso-soft">
          Direct COD &amp; Contact-confirmed orders. Transition orders from
          placed to delivered or refunded.
        </p>
      </div>
      <OrdersManager orders={rows} />
    </div>
  );
}
