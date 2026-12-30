import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { ReturnRequestForm } from "@/features/account/components/return-request-form";
import { getServerSession } from "@/features/auth/lib/guards";
import { ReorderButton } from "@/features/orders/components/reorder-button";
import { ORDER_TIMELINE_STEPS } from "@/features/orders/lib/transitions";
import { Link } from "@/i18n/navigation";
import { isStaffRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { formatAedFromFils } from "@/lib/utils";

export default async function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const [{ orderNumber }, localeRaw, t] = await Promise.all([
    params,
    getLocale(),
    getTranslations("account"),
  ]);
  const locale = localeRaw === "ar" ? "ar" : "en";

  const session = await getServerSession().catch(() => null);
  if (!session?.user?.id) {
    notFound();
  }

  const order = await prisma.order
    .findUnique({
      where: { orderNumber },
      include: { items: true, returns: true },
    })
    .catch(() => null);

  if (
    !order ||
    (order.userId !== session.user.id && !isStaffRole(session.user.role))
  ) {
    notFound();
  }

  const activeIdx = ORDER_TIMELINE_STEPS.indexOf(
    order.status as (typeof ORDER_TIMELINE_STEPS)[number],
  );

  return (
    <Container className="max-w-3xl space-y-8 py-12 sm:py-16">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-mono text-2xl font-semibold text-espresso">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-xs text-espresso-soft">
            {formatAedFromFils(order.totalFils, locale)} • {order.status}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ReorderButton
            items={order.items.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
            }))}
          />
          <Link
            href={`/account/orders/${order.orderNumber}/invoice`}
            className="inline-flex h-9 items-center rounded-sm border border-espresso/30 px-4 text-xs font-medium text-espresso hover:bg-sand-light"
          >
            {t("vatInvoice")}
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-5 gap-2">
        {ORDER_TIMELINE_STEPS.map((step, idx) => (
          <div key={step} className="text-center">
            <div
              className={`h-2 w-full rounded-full ${
                activeIdx >= idx ? "bg-terracotta" : "bg-sand"
              }`}
            />
            <p className="mt-2 text-[10px] font-medium uppercase text-espresso-soft">
              {step}
            </p>
          </div>
        ))}
      </div>

      <div className="divide-y divide-border rounded-sm border border-border bg-white/80">
        {order.items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-4 p-4 text-sm"
          >
            <div>
              <p className="font-medium text-espresso">
                {locale === "ar" ? item.productNameAr : item.productNameEn}
              </p>
              <p className="text-xs text-espresso-soft">
                {item.size} /{" "}
                {locale === "ar" ? item.colorNameAr : item.colorNameEn} ×{" "}
                {item.quantity}
              </p>
            </div>
            <span className="font-medium">
              {formatAedFromFils(item.lineTotalFils, locale)}
            </span>
          </div>
        ))}
      </div>

      {order.status === "DELIVERED" ? (
        <ReturnRequestForm orderId={order.id} />
      ) : null}
    </Container>
  );
}
