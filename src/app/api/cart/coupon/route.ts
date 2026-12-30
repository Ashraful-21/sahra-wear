import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCartOwner, loadCartDto } from "@/features/cart/lib/cart-server";
import { validateCouponForSubtotal } from "@/features/cart/lib/pricing";
import { prisma } from "@/lib/prisma";

const applySchema = z.object({
  code: z.string().trim().min(2).max(40),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = applySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a coupon code." }, { status: 400 });
  }

  const owner = await getCartOwner();
  if (!owner.userId && !owner.sessionId) {
    return NextResponse.json({ error: "Cart is empty." }, { status: 404 });
  }

  const code = parsed.data.code.toUpperCase();
  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon) {
    return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
  }

  const cart = await prisma.cart.findUnique({
    where: owner.userId
      ? { userId: owner.userId }
      : { sessionId: owner.sessionId! },
    include: { items: { include: { variant: true } } },
  });
  if (!cart) {
    return NextResponse.json({ error: "Cart is empty." }, { status: 404 });
  }

  const subtotalFils = cart.items.reduce(
    (sum, i) => sum + i.variant.priceFils * i.quantity,
    0,
  );
  const check = validateCouponForSubtotal(coupon, subtotalFils);
  if (!check.valid) {
    return NextResponse.json(
      { error: check.error ?? "Coupon cannot be applied." },
      { status: 400 },
    );
  }

  await prisma.cart.update({
    where: { id: cart.id },
    data: { couponId: coupon.id },
  });

  return NextResponse.json(await loadCartDto());
}

export async function DELETE() {
  const owner = await getCartOwner();
  if (!owner.userId && !owner.sessionId) {
    return NextResponse.json(await loadCartDto());
  }

  const cart = await prisma.cart.findUnique({
    where: owner.userId
      ? { userId: owner.userId }
      : { sessionId: owner.sessionId! },
    select: { id: true },
  });
  if (cart) {
    await prisma.cart.update({
      where: { id: cart.id },
      data: { couponId: null },
    });
  }

  return NextResponse.json(await loadCartDto());
}
