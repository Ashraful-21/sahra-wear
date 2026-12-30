import { requireStaffPage } from "@/features/auth/lib/guards";
import { STAFF_ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { formatAedFromFils } from "@/lib/utils";

export default async function AdminCustomersPage() {
  await requireStaffPage(STAFF_ROLES);

  const customers = await prisma.user.findMany({
    where: { role: "customer" },
    include: {
      orders: { select: { totalFils: true, status: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-espresso">
          Customers
        </h1>
        <p className="mt-1 text-sm text-espresso-soft">
          Customer directory with order counts and lifetime spend.
        </p>
      </div>

      <div className="rounded-sm border border-border bg-white/80 p-5">
        {customers.length === 0 ? (
          <p className="text-sm text-espresso-soft">No customers yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-2 pe-4">Name</th>
                  <th className="py-2 pe-4">Email</th>
                  <th className="py-2 pe-4">Phone</th>
                  <th className="py-2 pe-4">Orders</th>
                  <th className="py-2">Total Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {customers.map((c) => {
                  const spend = c.orders
                    .filter((o) => o.status !== "CANCELLED")
                    .reduce((sum, o) => sum + o.totalFils, 0);
                  return (
                    <tr key={c.id}>
                      <td className="py-2.5 pe-4 font-medium">{c.name}</td>
                      <td className="py-2.5 pe-4 text-espresso-soft">
                        {c.email}
                      </td>
                      <td className="py-2.5 pe-4 font-mono text-xs">
                        {c.phoneNumber ?? "—"}
                      </td>
                      <td className="py-2.5 pe-4">{c.orders.length}</td>
                      <td className="py-2.5 font-medium">
                        {formatAedFromFils(spend, "en")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
