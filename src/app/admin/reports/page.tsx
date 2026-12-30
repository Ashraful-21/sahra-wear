import { requireStaffPage } from "@/features/auth/lib/guards";
import { buildSalesVatReport } from "@/features/orders/lib/reports";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { formatAedFromFils } from "@/lib/utils";

export default async function AdminReportsPage() {
  await requireStaffPage([ROLES.MANAGER, ROLES.SUPER_ADMIN]);

  const orders = await prisma.order.findMany({
    select: {
      status: true,
      subtotalFils: true,
      discountFils: true,
      shippingFils: true,
      vatFils: true,
      totalFils: true,
    },
  });

  const report = buildSalesVatReport(orders);

  const cards = [
    { label: "Active Orders", value: String(report.orderCount) },
    {
      label: "Gross Sales (incl. 5% VAT)",
      value: formatAedFromFils(report.grossSalesFils, "en"),
    },
    {
      label: "Net Sales (excl. VAT)",
      value: formatAedFromFils(report.netSalesExVatFils, "en"),
    },
    {
      label: "5% VAT Collected",
      value: formatAedFromFils(report.vatCollectedFils, "en"),
    },
    {
      label: "Total Discounts",
      value: formatAedFromFils(report.totalDiscountFils, "en"),
    },
    {
      label: "Delivery Charges",
      value: formatAedFromFils(report.totalShippingFils, "en"),
    },
    { label: "Cancelled Orders", value: String(report.cancelledCount) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-espresso">
          Sales &amp; UAE VAT Report
        </h1>
        <p className="mt-1 text-sm text-espresso-soft">
          Calculated server-side in integer fils. Cancelled orders are excluded
          from revenue and VAT totals.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-sm border border-border bg-white/80 p-5"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {card.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-espresso">
              {card.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
