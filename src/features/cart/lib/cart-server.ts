import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getServerSession } from "@/features/auth/lib/guards";
import { prisma } from "@/lib/prisma";
import { calculateCartTotals, type CartTotals, type UaeEmirate } from "./pricing";

export const CART_COOKIE_NAME = "sw_cart_sid";

export interface CartItemDto {
  id: string;
  variantId: string;
  productId: string;
  productSlug: string;
  productNameEn: string;
  productNameAr: string;
  imageUrl: string | null;
  sku: string;
  size: string;
  colorNameEn: string;
  colorNameAr: string;
  colorHex: string;
  unitPriceFils: number;
  lineTotalFils: number;
  quantity: number;
  maxStock: number;
}

export interface CartDto {
  id: string | null;
  itemCount: number;
  couponCode: string | null;
  items: CartItemDto[];
  totals: CartTotals;
}

const cartInclude = {
  coupon: true,
  items: {
    orderBy: { createdAt: "asc" as const },
    include: {
      variant: {
        include: {
          product: {
            include: {
              images: {
                orderBy: [
                  { isPrimary: "desc" as const },
                  { sortOrder: "asc" as const },
                ],
                take: 1,
              },
            },
          },
        },
      },
    },
  },
};

export async function getCartOwner(): Promise<{
  userId: string | null;
  sessionId: string | null;
}> {
  const session = await getServerSession();
  if (session?.user?.id) {
    return { userId: session.user.id, sessionId: null };
  }
  const cookieStore = await cookies();
  const sid = cookieStore.get(CART_COOKIE_NAME)?.value ?? null;
  return { userId: null, sessionId: sid };
}

export async function getOrCreateCart(): Promise<{
  cartId: string;
  newSessionId?: string;
}> {
  const owner = await getCartOwner();

  if (owner.userId) {
    const existing = await prisma.cart.findUnique({
      where: { userId: owner.userId },
      select: { id: true },
    });
    if (existing) return { cartId: existing.id };
    const created = await prisma.cart.create({
      data: { userId: owner.userId },
      select: { id: true },
    });
    return { cartId: created.id };
  }

  if (owner.sessionId) {
    const existing = await prisma.cart.findUnique({
      where: { sessionId: owner.sessionId },
      select: { id: true },
    });
    if (existing) return { cartId: existing.id };
  }

  const newSessionId = crypto.randomBytes(24).toString("hex");
  const created = await prisma.cart.create({
    data: { sessionId: newSessionId },
    select: { id: true },
  });
  return { cartId: created.id, newSessionId };
}

export async function loadCartDto(emirate: UaeEmirate = "DUBAI"): Promise<CartDto> {
  const owner = await getCartOwner();
  const emptyTotals = calculateCartTotals({ items: [], emirate });

  if (!owner.userId && !owner.sessionId) {
    return {
      id: null,
      itemCount: 0,
      couponCode: null,
      items: [],
      totals: emptyTotals,
    };
  }

  const cart = await prisma.cart.findUnique({
    where: owner.userId
      ? { userId: owner.userId }
      : { sessionId: owner.sessionId! },
    include: cartInclude,
  });

  if (!cart) {
    return {
      id: null,
      itemCount: 0,
      couponCode: null,
      items: [],
      totals: emptyTotals,
    };
  }

  const items: CartItemDto[] = cart.items.map((item) => ({
    id: item.id,
    variantId: item.variantId,
    productId: item.variant.productId,
    productSlug: item.variant.product.slug,
    productNameEn: item.variant.product.nameEn,
    productNameAr: item.variant.product.nameAr,
    imageUrl: item.variant.product.images[0]?.url ?? null,
    sku: item.variant.sku,
    size: item.variant.size,
    colorNameEn: item.variant.colorNameEn,
    colorNameAr: item.variant.colorNameAr,
    colorHex: item.variant.colorHex,
    unitPriceFils: item.variant.priceFils,
    lineTotalFils: item.variant.priceFils * item.quantity,
    quantity: item.quantity,
    maxStock: item.variant.stockQty,
  }));

  const totals = calculateCartTotals({
    items: items.map((i) => ({
      unitPriceFils: i.unitPriceFils,
      quantity: i.quantity,
    })),
    emirate,
    coupon: cart.coupon,
  });

  return {
    id: cart.id,
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
    couponCode: cart.coupon?.code ?? null,
    items,
    totals,
  };
}
