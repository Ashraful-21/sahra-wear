import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";

const alertSchema = z
  .object({
    variantId: z.string().trim().min(1),
    email: z.string().trim().email().optional().or(z.literal("")),
    phoneNumber: z.string().trim().min(8).max(24).optional().or(z.literal("")),
  })
  .refine((d) => Boolean(d.email || d.phoneNumber), {
    message: "Provide an email or phone number.",
  });

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, "back-in-stock", 8, 60_000);
  if (limited) return limited;

  const body = await request.json().catch(() => null);
  const parsed = alertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }

  try {
    await prisma.backInStockAlert.create({
      data: {
        variantId: parsed.data.variantId,
        email: parsed.data.email || null,
        phoneNumber: parsed.data.phoneNumber || null,
      },
    });
  } catch {
    console.info("[Sahra Wear BackInStock][demo]", parsed.data);
  }

  return NextResponse.json({ ok: true });
}
