"use client";

import { RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/features/cart/components/cart-provider";

export interface ReorderItem {
  variantId: string | null;
  quantity: number;
}

export function ReorderButton({ items }: { items: ReorderItem[] }) {
  const t = useTranslations("account");
  const { addItem } = useCart();
  const [busy, setBusy] = useState(false);

  const validItems = items.filter(
    (item): item is { variantId: string; quantity: number } =>
      Boolean(item.variantId),
  );

  if (validItems.length === 0) return null;

  async function handleReorder() {
    setBusy(true);
    try {
      for (const item of validItems) {
        await addItem(item.variantId, item.quantity);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={busy}
      onClick={() => void handleReorder()}
    >
      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{busy ? t("reordering") : t("reorder")}</span>
    </Button>
  );
}
