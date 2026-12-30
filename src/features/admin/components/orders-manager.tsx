"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  getAllowedNextStatuses,
  type OrderLifecycleStatus,
} from "@/features/orders/lib/transitions";
import { formatAedFromFils } from "@/lib/utils";
import { updateOrderStatusAction } from "../actions/operations";
import { StatusBanner } from "./status-banner";

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  status: OrderLifecycleStatus;
  shippingName: string;
  shippingPhone: string;
  shippingEmirate: string;
  totalFils: number;
  vatFils: number;
  placedAt: string;
}

export function OrdersManager({ orders }: { orders: AdminOrderRow[] }) {
  const router = useRouter();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  async function handleStatus(orderId: string, next: OrderLifecycleStatus) {
    setUpdatingId(orderId);
    setFeedback(null);
    const res = await updateOrderStatusAction(orderId, next);
    setUpdatingId(null);
    if (!res.ok) {
      setFeedback({ tone: "error", message: res.message ?? "Update failed." });
      return;
    }
    setFeedback({ tone: "success", message: `Order moved to ${next}.` });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {feedback ? (
        <StatusBanner tone={feedback.tone} message={feedback.message} />
      ) : null}

      <div className="rounded-sm border border-border bg-white/80 p-5">
        {orders.length === 0 ? (
          <p className="text-sm text-espresso-soft">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-2 pe-4">Order</th>
                  <th className="py-2 pe-4">Customer</th>
                  <th className="py-2 pe-4">Emirate</th>
                  <th className="py-2 pe-4">Total (incl. 5% VAT)</th>
                  <th className="py-2 pe-4">Status</th>
                  <th className="py-2">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => {
                  const nextOptions = getAllowedNextStatuses(order.status);
                  return (
                    <tr key={order.id}>
                      <td className="py-3 pe-4 font-mono text-xs font-semibold">
                        {order.orderNumber}
                      </td>
                      <td className="py-3 pe-4">
                        <div className="font-medium">{order.shippingName}</div>
                        <div className="text-xs text-espresso-soft">
                          {order.shippingPhone}
                        </div>
                      </td>
                      <td className="py-3 pe-4 text-xs">
                        {order.shippingEmirate}
                      </td>
                      <td className="py-3 pe-4 font-medium">
                        {formatAedFromFils(order.totalFils, "en")}
                      </td>
                      <td className="py-3 pe-4">
                        <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-semibold uppercase">
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3">
                        {nextOptions.length === 0 ? (
                          <span className="text-xs text-muted-foreground">
                            Final
                          </span>
                        ) : (
                          <select
                            disabled={updatingId === order.id}
                            defaultValue=""
                            onChange={(e) => {
                              const next = e.target.value as OrderLifecycleStatus;
                              if (next) void handleStatus(order.id, next);
                            }}
                            className="h-8 rounded-sm border border-border bg-warm-white px-2 text-xs"
                          >
                            <option value="">Move to…</option>
                            {nextOptions.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        )}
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
