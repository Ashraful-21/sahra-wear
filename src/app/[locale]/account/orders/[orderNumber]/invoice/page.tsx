import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { getServerSession } from "@/features/auth/lib/guards";
import { isStaffRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { formatAedFromFils } from "@/lib/utils";

export default async function VatInvoicePage({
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
      include: { items: true, payments: true },
    })
    .catch(() => null);

  if (
    !order ||
    (order.userId !== session.user.id && !isStaffRole(session.user.role))
  ) {
    notFound();
  }

  const legalName = process.env.STORE_LEGAL_NAME ?? "Sahra Wear Trading LLC";
  const trn = process.env.STORE_TRN ?? "100000000000003";
  const netExVatFils = Math.max(0, order.totalFils - order.vatFils);

  return (
    <Container className="py-10 sm:py-16">
      <div className="mx-auto max-w-3xl rounded-sm border border-border bg-white p-8 shadow-sm print:border-0 print:p-0 print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
          <div>
            <h1 className="font-serif text-3xl font-medium text-espresso">
              {t("vatInvoice")}
            </h1>
            <p className="mt-1 text-sm font-medium text-espresso">{legalName}</p>
            <p className="text-xs text-muted-foreground">TRN: {trn}</p>
          </div>
          <div className="text-end text-xs text-espresso-soft">
            <p className="font-mono text-sm font-semibold text-espresso">
              {order.orderNumber}
            </p>
            <p className="mt-1">
              {new Date(order.placedAt).toLocaleDateString(
                locale === "ar" ? "ar-AE" : "en-AE",
              )}
            </p>
            <p className="mt-1">{order.payments[0]?.method ?? "CASH_ON_DELIVERY"}</p>
          </div>
        </div>

        <div className="mt-6 text-sm text-espresso-soft">
          <p className="font-medium text-espresso">{order.shippingName}</p>
          <p>{order.shippingPhone}</p>
          <p>
            {order.shippingBuild ? `${order.shippingBuild}, ` : ""}
            {order.shippingStreet}, {order.shippingArea}, {order.shippingCity},{" "}
            {order.shippingEmirate}
          </p>
        </div>

        <table className="mt-8 w-full text-start text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="py-2 text-start">Item</th>
              <th className="py-2 text-start">SKU</th>
              <th className="py-2 text-end">Qty</th>
              <th className="py-2 text-end">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="py-3">
                  {locale === "ar" ? item.productNameAr : item.productNameEn} (
                  {item.size})
                </td>
                <td className="py-3 font-mono text-xs">{item.sku}</td>
                <td className="py-3 text-end">{item.quantity}</td>
                <td className="py-3 text-end">
                  {formatAedFromFils(item.lineTotalFils, locale)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ms-auto mt-8 max-w-xs space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between text-espresso-soft">
            <dt>Subtotal</dt>
            <dd>{formatAedFromFils(order.subtotalFils, locale)}</dd>
          </div>
          {order.discountFils > 0 ? (
            <div className="flex justify-between text-terracotta-dark">
              <dt>Discount</dt>
              <dd>-{formatAedFromFils(order.discountFils, locale)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between text-espresso-soft">
            <dt>Delivery</dt>
            <dd>{formatAedFromFils(order.shippingFils, locale)}</dd>
          </div>
          <div className="flex justify-between text-espresso-soft">
            <dt>Net (excl. VAT)</dt>
            <dd>{formatAedFromFils(netExVatFils, locale)}</dd>
          </div>
          <div className="flex justify-between text-espresso-soft">
            <dt>VAT (5%)</dt>
            <dd>{formatAedFromFils(order.vatFils, locale)}</dd>
          </div>
          <div className="flex justify-between border-t border-border pt-2 text-base font-semibold text-espresso">
            <dt>Total (incl. 5% VAT)</dt>
            <dd>{formatAedFromFils(order.totalFils, locale)}</dd>
          </div>
        </dl>
      </div>
    </Container>
  );
}
