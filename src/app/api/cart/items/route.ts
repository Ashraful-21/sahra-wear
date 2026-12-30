import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  CART_COOKIE_NAME,
  getCartOwner,
  getOrCreateCart,
  loadCartDto,
} from "@/features/cart/lib/cart-server";
import { prisma } from "@/lib/prisma";

const addItemSchema = z.object({
  variantId: z.string().trim().min(1),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
});

const updateItemSchema = z.object({
  itemId: z.string().trim().min(1),
  quantity: z.coerce.number().int().min(0).max(20),
});

const deleteItemSchema = z.object({
  itemId: z.string().trim().min(1),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = addItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart item." }, { status: 400 });
  }

  const variant = await prisma.productVariant.findUnique({
    where: { id: parsed.data.variantId, isActive: true },
    select: { id: true, stockQty: true },
  });
  if (!variant || variant.stockQty < 1) {
    return NextResponse.json(
      { error: "This variant is out of stock." },
      { status: 409 },
    );
  }

  const { cartId, newSessionId } = await getOrCreateCart();
  const existing = await prisma.cartItem.findUnique({
    where: {
      cartId_variantId: { cartId, variantId: variant.id },
    },
  });

  const nextQty = (existing?.quantity ?? 0) + parsed.data.quantity;
  if (nextQty > variant.stockQty) {
    return NextResponse.json(
      { error: `Only ${variant.stockQty} left in stock.` },
      { status: 409 },
    );
  }

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: nextQty },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId, variantId: variant.id, quantity: parsed.data.quantity },
    });
  }

  const response = NextResponse.json(await loadCartDto());
  if (newSessionId) {
    response.cookies.set(CART_COOKIE_NAME, newSessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return response;
}

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = updateItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update." }, { status: 400 });
  }

  const owner = await getCartOwner();
  if (!owner.userId && !owner.sessionId) {
    return NextResponse.json({ error: "Cart not found." }, { status: 404 });
  }

  const item = await prisma.cartItem.findUnique({
    where: { id: parsed.data.itemId },
    include: { cart: true, variant: { select: { stockQty: true } } },
  });

  if (
    !item ||
    (owner.userId
      ? item.cart.userId !== owner.userId
      : item.cart.sessionId !== owner.sessionId)
  ) {
    return NextResponse.json({ error: "Cart item not found." }, { status: 404 });
  }

  if (parsed.data.quantity === 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  } else if (parsed.data.quantity > item.variant.stockQty) {
    return NextResponse.json(
      { error: `Only ${item.variant.stockQty} left in stock.` },
      { status: 409 },
    );
  } else {
    await prisma.cartItem.update({
      where: { id: item.id },
      data: { quantity: parsed.data.quantity },
    });
  }

  return NextResponse.json(await loadCartDto());
}

export async function DELETE(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = deleteItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const owner = await getCartOwner();
  if (!owner.userId && !owner.sessionId) {
    return NextResponse.json({ error: "Cart not found." }, { status: 404 });
  }

  const item = await prisma.cartItem.findUnique({
    where: { id: parsed.data.itemId },
    include: { cart: true },
  });

  if (
    item &&
    (owner.userId
      ? item.cart.userId === owner.userId
      : item.cart.sessionId === owner.sessionId)
  ) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  }

  return NextResponse.json(await loadCartDto());
}
