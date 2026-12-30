import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createDirectDispatch } from "@/features/shipping/lib/courier";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";

const trackSchema = z.object({
  orderNumber: z.string().trim().min(4).max(40),
  phone: z.string().trim().min(6).max(24),
});

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, "track-order", 10, 60_000);
  if (limited) return limited;

  const body = await request.json().catch(() => null);
  const parsed = trackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a valid order number and phone number." },
      { status: 400 },
    );
  }

  const normalizedPhone = parsed.data.phone.replace(/[^\d]/g, "");

  try {
    const order = await prisma.order.findUnique({
      where: { orderNumber: parsed.data.orderNumber.toUpperCase() },
      include: { items: true, payments: true },
    });

    if (
      !order ||
      !order.shippingPhone.replace(/[^\d]/g, "").endsWith(normalizedPhone.slice(-7))
    ) {
      return NextResponse.json(
        { error: "Order not found." },
        { status: 404 },
      );
    }

    const dispatch = createDirectDispatch(order.orderNumber, "cod");

    return NextResponse.json({
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        totalFils: order.totalFils,
        vatFils: order.vatFils,
        placedAt: order.placedAt,
        shippingEmirate: order.shippingEmirate,
        shippingCity: order.shippingCity,
        itemCount: order.items.reduce((sum, i) => sum + i.quantity, 0),
        paymentMethod: order.payments[0]?.method ?? "CASH_ON_DELIVERY",
        dispatch,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to look up order right now." },
      { status: 503 },
    );
  }
}
