import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { enforceRateLimit } from "@/lib/rate-limit";

const newsletterSchema = z.object({
  email: z.string().trim().email(),
});

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, "newsletter", 5, 60_000);
  if (limited) return limited;

  const body = await request.json().catch(() => null);
  const parsed = newsletterSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 },
    );
  }

  // Ready to persist into a NewsletterSubscriber table or ESP (Klaviyo/Resend)
  console.info(`[Sahra Wear Newsletter] Subscribed: ${parsed.data.email}`);
  return NextResponse.json({ ok: true });
}
