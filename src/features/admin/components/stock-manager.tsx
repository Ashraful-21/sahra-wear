"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatAedFromFils } from "@/lib/utils";
import { updateVariantStockAction } from "../actions/catalog";
import { StatusBanner } from "./status-banner";

export interface StockRow {
  id: string;
  sku: string;
  productNameEn: string;
  size: string;
  colorNameEn: string;
  priceFils: number;
  stockQty: number;
  lowStockThreshold: number;
}

export function StockManager({ variants }: { variants: StockRow[] }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<
    Record<string, { stockQty: string; lowStockThreshold: string }>
  >({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSave(row: StockRow) {
    const draft = drafts[row.id];
    const stockQty = Number(draft?.stockQty ?? row.stockQty);
    const lowStockThreshold = Number(
      draft?.lowStockThreshold ?? row.lowStockThreshold,
    );

    setSavingId(row.id);
    setFeedback(null);
    const res = await updateVariantStockAction({
      variantId: row.id,
      stockQty,
      lowStockThreshold,
    });
    setSavingId(null);

    if (!res.ok) {
      setFeedback({ tone: "error", message: res.message ?? "Update failed." });
      return;
    }

    setFeedback({
      tone: "success",
      message: `Stock updated for ${row.sku}.`,
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {feedback ? (
        <StatusBanner tone={feedback.tone} message={feedback.message} />
      ) : null}

      <div className="rounded-sm border border-border bg-white/80 p-5">
        {variants.length === 0 ? (
          <p className="text-sm text-espresso-soft">
            No variants found. Add products to manage stock.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-2 pe-4">Product</th>
                  <th className="py-2 pe-4">SKU</th>
                  <th className="py-2 pe-4">Variant</th>
                  <th className="py-2 pe-4">Price</th>
                  <th className="py-2 pe-4">Stock Qty</th>
                  <th className="py-2 pe-4">Alert At</th>
                  <th className="py-2 text-right">Save</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {variants.map((row) => {
                  const draft = drafts[row.id];
                  const qtyValue = draft?.stockQty ?? String(row.stockQty);
                  const alertValue =
                    draft?.lowStockThreshold ?? String(row.lowStockThreshold);
                  const isLow = row.stockQty <= row.lowStockThreshold;

                  return (
                    <tr key={row.id} className={isLow ? "bg-terracotta/5" : ""}>
                      <td className="py-2.5 pe-4 font-medium">
                        {row.productNameEn}
                      </td>
                      <td className="py-2.5 pe-4 font-mono text-xs">
                        {row.sku}
                      </td>
                      <td className="py-2.5 pe-4 text-espresso-soft">
                        {row.size} / {row.colorNameEn}
                      </td>
                      <td className="py-2.5 pe-4">
                        {formatAedFromFils(row.priceFils, "en")}
                      </td>
                      <td className="py-2.5 pe-4">
                        <input
                          type="number"
                          min={0}
                          value={qtyValue}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [row.id]: {
                                stockQty: e.target.value,
                                lowStockThreshold: alertValue,
                              },
                            }))
                          }
                          className="h-9 w-20 rounded-sm border border-border bg-warm-white px-2 text-sm"
                        />
                      </td>
                      <td className="py-2.5 pe-4">
                        <input
                          type="number"
                          min={0}
                          value={alertValue}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [row.id]: {
                                stockQty: qtyValue,
                                lowStockThreshold: e.target.value,
                              },
                            }))
                          }
                          className="h-9 w-20 rounded-sm border border-border bg-warm-white px-2 text-sm"
                        />
                      </td>
                      <td className="py-2.5 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={savingId === row.id}
                          onClick={() => handleSave(row)}
                        >
                          {savingId === row.id ? "Saving…" : "Update"}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
