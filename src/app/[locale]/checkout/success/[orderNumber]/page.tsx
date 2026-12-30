import { CheckCircle2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";

export default async function CheckoutSuccessPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const [{ orderNumber }, t] = await Promise.all([
    params,
    getTranslations("checkout"),
  ]);

  return (
    <Container className="py-20 sm:py-28">
      <div className="mx-auto max-w-lg rounded-sm border border-border bg-white/80 p-8 text-center">
        <CheckCircle2
          className="mx-auto h-12 w-12 text-terracotta"
          aria-hidden="true"
        />
        <h1 className="mt-5 font-serif text-3xl font-medium text-espresso">
          {t("successTitle")}
        </h1>
        <p className="mt-2 text-sm text-espresso-soft">{t("successSubtitle")}</p>

        <div className="mt-6 rounded-sm border border-border bg-sand-light px-4 py-3">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            {t("orderNumberLabel")}
          </p>
          <p className="mt-1 font-mono text-lg font-semibold text-espresso">
            {orderNumber}
          </p>
        </div>

        <Link
          href="/"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-sm bg-espresso px-6 text-sm font-medium text-warm-white hover:bg-espresso-soft"
        >
          {t("backToShop")}
        </Link>
      </div>
    </Container>
  );
}
