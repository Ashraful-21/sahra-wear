import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { getServerSession } from "@/features/auth/lib/guards";
import { Link } from "@/i18n/navigation";
import { isStaffRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { formatAedFromFils } from "@/lib/utils";

export default async function AccountPage() {
  const [localeRaw, t, tAuth] = await Promise.all([
    getLocale(),
    getTranslations("account"),
    getTranslations("auth"),
  ]);
  const locale = localeRaw === "ar" ? "ar" : "en";

  const session = await getServerSession().catch(() => null);

  if (!session?.user?.id) {
    return (
      <Container className="py-20 text-center">
        <h1 className="font-serif text-4xl font-medium text-espresso">
          {t("title")}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-espresso-soft">
          {t("signInPrompt")}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/account/sign-in"
            className="inline-flex h-11 items-center rounded-sm bg-espresso px-6 text-sm font-medium text-warm-white hover:bg-espresso-soft"
          >
            {t("title")}
          </Link>
          <Link
            href="/track-order"
            className="inline-flex h-11 items-center rounded-sm border border-espresso/30 px-6 text-sm font-medium text-espresso hover:bg-sand-light"
          >
            {t("trackOrderTitle")}
          </Link>
        </div>
      </Container>
    );
  }

  const [orders, wishlist] = await Promise.all([
    prisma.order
      .findMany({
        where: { userId: session.user.id },
        orderBy: { placedAt: "desc" },
        take: 20,
      })
      .catch(() => []),
    prisma.wishlistItem
      .findMany({
        where: { userId: session.user.id },
        include: {
          product: {
            select: { slug: true, nameEn: true, nameAr: true },
          },
        },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
  ]);

  return (
    <Container className="space-y-10 py-12 sm:py-16">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-serif text-4xl font-medium text-espresso">
            {t("title")}
          </h1>
          <p className="mt-2 text-sm text-espresso-soft">
            {t("welcome", { name: session.user.name || session.user.email })}
          </p>
        </div>
        {isStaffRole(session.user.role) ? (
          <a
            href="/admin"
            className="inline-flex h-10 items-center rounded-sm bg-espresso px-5 text-xs font-semibold uppercase tracking-wider text-warm-white hover:bg-terracotta"
          >
            {tAuth("adminPanel")}
          </a>
        ) : null}
      </header>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-medium text-espresso">
          {t("orders")} ({orders.length})
        </h2>
        {orders.length === 0 ? (
          <p className="rounded-sm border border-border bg-white/70 p-6 text-sm text-espresso-soft">
            {t("noOrders")}
          </p>
        ) : (
          <div className="divide-y divide-border rounded-sm border border-border bg-white/80">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div>
                  <p className="font-mono text-sm font-semibold text-espresso">
                    {order.orderNumber}
                  </p>
                  <p className="mt-1 text-xs text-espresso-soft">
                    {new Date(order.placedAt).toLocaleDateString(
                      locale === "ar" ? "ar-AE" : "en-AE",
                    )}{" "}
                    • {formatAedFromFils(order.totalFils, locale)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="rounded-full bg-sand px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-espresso">
                    {order.status}
                  </span>
                  <Link
                    href={`/account/orders/${order.orderNumber}`}
                    className="text-xs font-medium text-espresso underline-offset-4 hover:underline"
                  >
                    {t("viewOrder")}
                  </Link>
                  <Link
                    href={`/account/orders/${order.orderNumber}/invoice`}
                    className="text-xs font-semibold text-terracotta hover:underline"
                  >
                    {t("vatInvoice")}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-medium text-espresso">
          {t("wishlist")} ({wishlist.length})
        </h2>
        {wishlist.length === 0 ? (
          <p className="rounded-sm border border-border bg-white/70 p-6 text-sm text-espresso-soft">
            {t("noWishlist")}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {wishlist.map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.product.slug}`}
                className="rounded-sm border border-border bg-white/80 p-4 text-sm font-medium text-espresso hover:border-terracotta"
              >
                {locale === "ar" ? item.product.nameAr : item.product.nameEn}
              </Link>
            ))}
          </div>
        )}
      </section>
    </Container>
  );
}
