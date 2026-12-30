import { useTranslations } from "next-intl";
import { Container } from "@/components/ui/container";

export default function Loading() {
  const t = useTranslations("states");

  return (
    <Container className="flex min-h-[50vh] items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3 text-center">
        <div
          aria-hidden="true"
          className="h-8 w-8 animate-spin rounded-full border-2 border-sand border-t-terracotta"
        />
        <p className="text-sm text-espresso-soft">{t("loading")}</p>
      </div>
    </Container>
  );
}
