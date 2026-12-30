import { useTranslations } from "next-intl";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";

export default function NotFoundPage() {
  const t = useTranslations("states");

  return (
    <Container className="flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
      <h1 className="font-serif text-3xl font-medium text-espresso">
        {t("notFoundTitle")}
      </h1>
      <p className="mt-3 max-w-md text-sm text-espresso-soft">
        {t("notFoundDescription")}
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-11 items-center justify-center rounded-sm bg-espresso px-6 text-sm font-medium text-warm-white transition-colors hover:bg-espresso-soft"
      >
        {t("backHome")}
      </Link>
    </Container>
  );
}
