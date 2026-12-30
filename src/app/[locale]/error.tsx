"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("states");

  return (
    <Container className="flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
      <h1 className="font-serif text-3xl font-medium text-espresso">
        {t("errorTitle")}
      </h1>
      <p className="mt-3 max-w-md text-sm text-espresso-soft">
        {t("errorDescription")}
      </p>
      <Button onClick={reset} className="mt-6">
        {t("retry")}
      </Button>
    </Container>
  );
}
