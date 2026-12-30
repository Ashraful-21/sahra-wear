import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { OrderTracker } from "@/features/orders/components/order-tracker";

export default async function TrackOrderPage() {
  const t = await getTranslations("account");

  return (
    <Container className="py-12 sm:py-16">
      <header className="mb-10 text-center">
        <h1 className="font-serif text-4xl font-medium tracking-tight text-espresso">
          {t("trackOrderTitle")}
        </h1>
        <p className="mt-2 text-sm text-espresso-soft">
          {t("trackOrderSubtitle")}
        </p>
      </header>
      <OrderTracker />
    </Container>
  );
}
