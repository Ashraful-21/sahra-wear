import { NextResponse } from "next/server";
import { requireStaffApi } from "@/features/auth/lib/guards";
import { sendEmail } from "@/features/notifications/lib/notify";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

/**
 * Triggers abandoned cart reminder emails for carts inactive for >= 2 hours.
 * Protected by Manager / Super Admin role check (wire cron via signed secret if needed).
 */
export async function POST() {
  const auth = await requireStaffApi([ROLES.MANAGER, ROLES.SUPER_ADMIN]);
  if (!auth.ok) return auth.response;

  const cutoff = new Date(Date.now() - 2 * 60 * 60 * 1000);

  const staleCarts = await prisma.cart.findMany({
    where: {
      updatedAt: { lt: cutoff },
      userId: { not: null },
      items: { some: {} },
    },
    include: {
      user: { select: { email: true, name: true } },
      items: true,
    },
    take: 50,
  });

  let sentCount = 0;
  for (const cart of staleCarts) {
    if (!cart.user?.email) continue;
    await sendEmail({
      to: cart.user.email,
      subject: "Your Sahra Wear bag is waiting",
      text: `Hello ${cart.user.name}, you have ${cart.items.length} item(s) waiting in your Sahra Wear bag. Need sizing help? Reply or message us on WhatsApp.`,
    });
    sentCount++;
  }

  return NextResponse.json({
    ok: true,
    staleFound: staleCarts.length,
    remindersSent: sentCount,
  });
}
