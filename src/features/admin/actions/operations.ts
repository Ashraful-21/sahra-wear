"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "@/features/auth/lib/guards";
import { evaluateRoleGuard } from "@/features/auth/lib/role-guard";
import { notifyOrderStatusChange } from "@/features/notifications/lib/notify";
import {
  canTransitionOrderStatus,
  type OrderLifecycleStatus,
} from "@/features/orders/lib/transitions";
import { OrderStatus, ReturnStatus, ReviewStatus } from "@/generated/prisma/client";
import { ROLES, STAFF_ROLES, type AppRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

interface OpResult {
  ok: boolean;
  message?: string;
}

async function assertRole(roles: readonly AppRole[]) {
  const session = await getServerSession();
  const check = evaluateRoleGuard(session?.user?.role, Boolean(session), roles);
  if (!check.allowed) {
    throw new Error("Unauthorized");
  }
  return session!;
}

export async function updateOrderStatusAction(
  orderId: string,
  nextStatus: OrderLifecycleStatus,
): Promise<OpResult> {
  try {
    await assertRole(STAFF_ROLES);
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: { select: { email: true } } },
    });
    if (!order) {
      return { ok: false, message: "Order not found." };
    }

    if (
      !canTransitionOrderStatus(
        order.status as OrderLifecycleStatus,
        nextStatus,
      )
    ) {
      return {
        ok: false,
        message: `Cannot move order from ${order.status} to ${nextStatus}.`,
      };
    }

    await prisma.order.update({
      where: { id: orderId },
      data: { status: nextStatus as OrderStatus },
    });

    await notifyOrderStatusChange({
      orderNumber: order.orderNumber,
      status: nextStatus,
      phoneNumber: order.shippingPhone,
      email: order.user?.email,
    });

    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to update order.",
    };
  }
}

export async function updateReturnStatusAction(
  returnId: string,
  status: ReturnStatus,
  staffNote?: string,
): Promise<OpResult> {
  try {
    await assertRole(STAFF_ROLES);
    await prisma.returnRequest.update({
      where: { id: returnId },
      data: {
        status,
        staffNote: staffNote ?? null,
        resolvedAt:
          status === ReturnStatus.REFUNDED || status === ReturnStatus.REJECTED
            ? new Date()
            : null,
      },
    });
    revalidatePath("/admin/returns");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to update return.",
    };
  }
}

export async function moderateReviewAction(
  reviewId: string,
  status: ReviewStatus,
): Promise<OpResult> {
  try {
    await assertRole([ROLES.MANAGER, ROLES.SUPER_ADMIN]);
    await prisma.review.update({
      where: { id: reviewId },
      data: { status },
    });
    revalidatePath("/admin/reviews");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to update review.",
    };
  }
}
