"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function WishlistButton({
  productId,
  initialSaved = false,
}: {
  productId: string;
  initialSaved?: boolean;
}) {
  const t = useTranslations("account");
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  async function handleToggle() {
    setBusy(true);
    setHint(null);
    try {
      const res = await fetch("/api/account/wishlist", {
        method: saved ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (res.status === 401) {
        setHint(t("signInPrompt"));
        return;
      }
      if (res.ok) {
        setSaved(!saved);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        disabled={busy}
        onClick={() => void handleToggle()}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-sm border px-4 text-xs font-medium transition-colors",
          saved
            ? "border-terracotta bg-terracotta/10 text-terracotta-dark"
            : "border-border bg-white text-espresso hover:border-terracotta",
        )}
      >
        <Heart
          className={cn("h-4 w-4", saved ? "fill-terracotta text-terracotta" : "")}
          aria-hidden="true"
        />
        <span>{t("wishlist")}</span>
      </button>
      {hint ? <p className="text-[11px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
