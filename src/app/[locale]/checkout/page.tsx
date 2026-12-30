import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { CheckoutForm } from "@/features/checkout/components/checkout-form";

export default async function CheckoutPage() {
  const t = await getTranslations("checkout");

  return (
    <Container className="py-12 sm:py-16">
      <header className="mb-8 border-b border-border pb-6">
        <h1 className="font-serif text-4xl font-medium tracking-tight text-espresso">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-espresso-soft">{t("subtitle")}</p>
      </header>
      <CheckoutForm />
    </Container>
  );
}
