import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/features/auth/lib/guards";
import { prisma } from "@/lib/prisma";

const returnSchema = z.object({
  orderId: z.string().trim().min(1),
  reason: z.string().trim().min(5).max(1000),
});

export async function POST(request: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = returnSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please describe the reason for your exchange or return." },
      { status: 400 },
    );
  }

  const order = await prisma.order.findUnique({
    where: { id: parsed.data.orderId },
    select: { id: true, userId: true, totalFils: true },
  });

  if (!order || order.userId !== session.user.id) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const returnNumber = `RET-${new Date().getUTCFullYear()}-${crypto
    .randomBytes(2)
    .toString("hex")
    .toUpperCase()}`;

  const created = await prisma.returnRequest.create({
    data: {
      returnNumber,
      orderId: order.id,
      userId: session.user.id,
      reason: parsed.data.reason,
      refundFils: order.totalFils,
    },
  });

  return NextResponse.json({ ok: true, returnRequest: created });
}
