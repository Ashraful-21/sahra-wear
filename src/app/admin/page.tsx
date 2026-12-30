import Link from "next/link";
import { requireStaffPage } from "@/features/auth/lib/guards";
import { hasRoleAccess, normalizeRole, ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { formatAedFromFils } from "@/lib/utils";

export default async function AdminDashboardPage() {
  const session = await requireStaffPage();
  const role = normalizeRole(session.user.role);

  const [
    productsCount,
    categoriesCount,
    collectionsCount,
    bannersCount,
    ordersCount,
    revenueAgg,
    lowStockVariants,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
    prisma.collection.count(),
    prisma.homeBanner.count({ where: { isActive: true } }),
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { totalFils: true } }),
    prisma.productVariant.findMany({
      where: { isActive: true, stockQty: { lte: 5 } },
      include: { product: { select: { nameEn: true } } },
      orderBy: { stockQty: "asc" },
      take: 6,
    }),
  ]);

  const totalRevenueFils = revenueAgg._sum.totalFils ?? 0;

  const stats = [
    { label: "Products", value: String(productsCount), href: "/admin/products" },
    {
      label: "Categories",
      value: String(categoriesCount),
      href: "/admin/categories",
    },
    {
      label: "Collections",
      value: String(collectionsCount),
      href: "/admin/collections",
    },
    {
      label: "Active Banners",
      value: String(bannersCount),
      href: "/admin/banners",
    },
    { label: "Orders", value: String(ordersCount), href: "/admin/stock" },
    {
      label: "Gross Revenue (incl. 5% VAT)",
      value: formatAedFromFils(totalRevenueFils, "en"),
      href: "/admin",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-espresso">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-espresso-soft">
            Overview of catalog, stock alerts, and store activity.
          </p>
        </div>
        {hasRoleAccess(role, [ROLES.MANAGER, ROLES.SUPER_ADMIN]) ? (
          <Link
            href="/admin/products"
            className="inline-flex h-10 items-center justify-center rounded-sm bg-espresso px-4 text-sm font-medium text-warm-white hover:bg-espresso-soft"
          >
            + New product
          </Link>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-sm border border-border bg-white/80 p-5 transition-colors hover:border-terracotta/50"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {stat.label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-espresso">
              {stat.value}
            </p>
          </Link>
        ))}
      </div>

      <section className="rounded-sm border border-border bg-white/80 p-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-espresso">
            Low Stock Alerts
          </h2>
          <Link
            href="/admin/stock"
            className="text-xs font-medium text-terracotta hover:underline"
          >
            Manage stock
          </Link>
        </div>

        {lowStockVariants.length === 0 ? (
          <p className="mt-4 text-sm text-espresso-soft">
            All active variants are healthy in stock.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-2 pe-4">Product</th>
                  <th className="py-2 pe-4">SKU</th>
                  <th className="py-2 pe-4">Variant</th>
                  <th className="py-2">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {lowStockVariants.map((variant) => (
                  <tr key={variant.id}>
                    <td className="py-2.5 pe-4 font-medium">
                      {variant.product.nameEn}
                    </td>
                    <td className="py-2.5 pe-4 font-mono text-xs">
                      {variant.sku}
                    </td>
                    <td className="py-2.5 pe-4 text-espresso-soft">
                      {variant.size} / {variant.colorNameEn}
                    </td>
                    <td className="py-2.5">
                      <span
                        className={
                          variant.stockQty === 0
                            ? "rounded-full bg-terracotta/15 px-2.5 py-0.5 text-xs font-semibold text-terracotta-dark"
                            : "rounded-full bg-sand px-2.5 py-0.5 text-xs font-semibold text-espresso"
                        }
                      >
                        {variant.stockQty}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
