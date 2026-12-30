import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/features/auth/lib/guards";
import { ReviewStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";

const reviewSchema = z.object({
  productId: z.string().trim().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().min(5).max(1500),
});

export async function GET(request: NextRequest) {
  const productId = request.nextUrl.searchParams.get("productId");
  if (!productId) {
    return NextResponse.json({ reviews: [] });
  }
  try {
    const reviews = await prisma.review.findMany({
      where: { productId, status: ReviewStatus.APPROVED },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    return NextResponse.json({ reviews });
  } catch {
    return NextResponse.json({ reviews: [] });
  }
}

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, "reviews", 5, 60_000);
  if (limited) return limited;

  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Please sign in to leave a review." },
      { status: 401 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide a rating (1–5) and review text." },
      { status: 400 },
    );
  }

  const purchased = await prisma.orderItem.findFirst({
    where: {
      productId: parsed.data.productId,
      order: { userId: session.user.id },
    },
    select: { id: true },
  });

  const review = await prisma.review.upsert({
    where: {
      productId_userId: {
        productId: parsed.data.productId,
        userId: session.user.id,
      },
    },
    update: {
      rating: parsed.data.rating,
      title: parsed.data.title ?? null,
      body: parsed.data.body,
      status: ReviewStatus.PENDING,
    },
    create: {
      productId: parsed.data.productId,
      userId: session.user.id,
      rating: parsed.data.rating,
      title: parsed.data.title ?? null,
      body: parsed.data.body,
      verifiedPurchase: Boolean(purchased),
      status: ReviewStatus.PENDING,
    },
  });

  return NextResponse.json({ ok: true, review });
}
