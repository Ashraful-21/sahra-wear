import { NextRequest, NextResponse } from "next/server";
import { getCartOwner } from "@/features/cart/lib/cart-server";
import {
  codCheckoutSchema,
  computeOrderFinancials,
  decrementStockAtomically,
  generateOrderNumber,
  OutOfStockError,
} from "@/features/checkout/lib/cod-service";
import { OrderStatus, PaymentMethod, PaymentStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, "checkout-cod", 8, 60_000);
  if (limited) return limited;

  const body = await request.json().catch(() => null);
  const parsed = codCheckoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Please complete all address fields.",
      },
      { status: 400 },
    );
  }

  const owner = await getCartOwner();
  if (!owner.userId && !owner.sessionId) {
    return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  }

  const address = parsed.data;

  try {
    const order = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: owner.userId
          ? { userId: owner.userId }
          : { sessionId: owner.sessionId! },
        include: {
          coupon: true,
          items: {
            include: {
              variant: {
                include: { product: true },
              },
            },
          },
        },
      });

      if (!cart || cart.items.length === 0) {
        throw new Error("EMPTY_CART");
      }

      // 1. Atomic stock reservation inside transaction (prevents overselling)
      await decrementStockAtomically(
        tx,
        cart.items.map((item) => ({
          variantId: item.variantId,
          sku: item.variant.sku,
          quantity: item.quantity,
        })),
      );

      // 2. Authoritative server-side total calculation (integer fils, 5% VAT)
      const financials = computeOrderFinancials({
        lines: cart.items.map((item) => ({
          unitPriceFils: item.variant.priceFils,
          quantity: item.quantity,
        })),
        emirate: address.emirate,
        coupon: cart.coupon,
      });

      // 3. Increment coupon usage count if applied & valid
      let appliedCouponId: string | null = null;
      let appliedCouponCode: string | null = null;
      if (cart.coupon && financials.discountFils > 0) {
        const updatedCoupon = await tx.coupon.updateMany({
          where: {
            id: cart.coupon.id,
            isActive: true,
            ...(cart.coupon.usageLimit !== null
              ? { usageCount: { lt: cart.coupon.usageLimit } }
              : {}),
          },
          data: { usageCount: { increment: 1 } },
        });
        if (updatedCoupon.count === 1) {
          appliedCouponId = cart.coupon.id;
          appliedCouponCode = cart.coupon.code;
        }
      }

      // 4. Create Order + OrderItem snapshots + COD Payment record
      const created = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: owner.userId,
          status: OrderStatus.CONFIRMED,
          currency: "AED",
          subtotalFils: financials.subtotalFils,
          discountFils: financials.discountFils,
          shippingFils: financials.shippingFils,
          vatFils: financials.vatFils,
          totalFils: financials.totalFils,
          couponId: appliedCouponId,
          couponCode: appliedCouponCode,
          shippingName: address.fullName,
          shippingPhone: address.phoneNumber,
          shippingEmirate: address.emirate,
          shippingCity: address.city,
          shippingArea: address.area,
          shippingStreet: address.street,
          shippingBuild: address.building,
          shippingApt: address.apartment,
          customerNote: address.customerNote,
          items: {
            create: cart.items.map((item) => ({
              productId: item.variant.productId,
              variantId: item.variantId,
              productNameEn: item.variant.product.nameEn,
              productNameAr: item.variant.product.nameAr,
              sku: item.variant.sku,
              size: item.variant.size,
              colorNameEn: item.variant.colorNameEn,
              colorNameAr: item.variant.colorNameAr,
              unitPriceFils: item.variant.priceFils,
              quantity: item.quantity,
              lineTotalFils: item.variant.priceFils * item.quantity,
            })),
          },
          payments: {
            create: {
              provider: "cod",
              method: PaymentMethod.CASH_ON_DELIVERY,
              status: PaymentStatus.PENDING,
              amountFils: financials.totalFils,
              currency: "AED",
            },
          },
        },
        select: {
          id: true,
          orderNumber: true,
          totalFils: true,
          vatFils: true,
          shippingFils: true,
          discountFils: true,
        },
      });

      // 5. Clear cart
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      await tx.cart.update({
        where: { id: cart.id },
        data: { couponId: null },
      });

      return created;
    });

    return NextResponse.json({ ok: true, order });
  } catch (err) {
    if (err instanceof OutOfStockError) {
      return NextResponse.json(
        { error: err.message, code: "OUT_OF_STOCK" },
        { status: 409 },
      );
    }
    if (err instanceof Error && err.message === "EMPTY_CART") {
      return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Unable to place order right now. Please try again." },
      { status: 500 },
    );
  }
}
