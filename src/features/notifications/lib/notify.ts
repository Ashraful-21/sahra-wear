import { sendOtpSms } from "@/features/auth/lib/sms";

export interface EmailPayload {
  to: string;
  subject: string;
  text: string;
}

/**
 * Sends transactional email via Resend when RESEND_API_KEY is configured,
 * or logs cleanly to the server console in local development.
 */
export async function sendEmail(payload: EmailPayload): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "Sahra Wear <orders@sahrawear.ae>";

  if (!apiKey) {
    console.info(
      `[Sahra Wear Email][dev] to=${payload.to} subject="${payload.subject}"\n${payload.text}`,
    );
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [payload.to],
      subject: payload.subject,
      text: payload.text,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error(`[Sahra Wear Email] Resend failed (${res.status}): ${errText}`);
  }
}

export async function notifyOrderStatusChange(params: {
  orderNumber: string;
  status: string;
  phoneNumber: string;
  email?: string | null;
}): Promise<void> {
  const message = `Sahra Wear: Your order ${params.orderNumber} status is now ${params.status}. Questions? Contact us via WhatsApp or phone.`;

  if (params.email) {
    await sendEmail({
      to: params.email,
      subject: `Sahra Wear Order ${params.orderNumber} — ${params.status}`,
      text: message,
    });
  }

  try {
    await sendOtpSms({ phoneNumber: params.phoneNumber, code: message });
  } catch (err) {
    console.error("[Sahra Wear SMS notification] failed:", err);
  }
}
