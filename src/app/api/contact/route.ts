import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendEmail } from "@/features/notifications/lib/notify";
import { enforceRateLimit } from "@/lib/rate-limit";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(24),
  email: z
    .string()
    .trim()
    .email()
    .optional()
    .or(z.literal("")),
  productRef: z.string().trim().max(160).optional(),
  message: z.string().trim().min(5).max(2000),
});

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, "contact", 5, 60_000);
  if (limited) return limited;

  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fill in your name, phone number, and message." },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const storeEmail =
    process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@sahrawear.ae";

  await sendEmail({
    to: storeEmail,
    subject: `Order Inquiry from ${d.name}${d.productRef ? ` — ${d.productRef}` : ""}`,
    text: [
      `Name: ${d.name}`,
      `Phone: ${d.phone}`,
      `Email: ${d.email || "—"}`,
      `Product / SKU: ${d.productRef || "—"}`,
      "",
      d.message,
    ].join("\n"),
  });

  return NextResponse.json({ ok: true });
}
