import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_GIFT_CARDS } from "@/features/growth/lib/demo-growth";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";

const checkSchema = z.object({
  code: z.string().trim().min(4).max(40),
});

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, "gift-card-check", 10, 60_000);
  if (limited) return limited;

  const body = await request.json().catch(() => null);
  const parsed = checkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a valid gift card code." },
      { status: 400 },
    );
  }

  const code = parsed.data.code.toUpperCase();

  try {
    const card = await prisma.giftCard.findUnique({ where: { code } });
    if (card) {
      return NextResponse.json({
        found: true,
        code: card.code,
        balanceFils: card.balanceFils,
        isActive: card.isActive,
        expiresAt: card.expiresAt,
      });
    }
  } catch {
    // Fall back to demo gift card when DB is unavailable
  }

  const demo = DEMO_GIFT_CARDS.find((c) => c.code === code);
  if (demo) {
    return NextResponse.json({
      found: true,
      code: demo.code,
      balanceFils: demo.balanceFils,
      isActive: demo.isActive,
      expiresAt: demo.expiresAt,
    });
  }

  return NextResponse.json(
    { found: false, error: "Gift card not found." },
    { status: 404 },
  );
}
