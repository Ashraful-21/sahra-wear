export interface OtpMessage {
  phoneNumber: string;
  code: string;
}

/**
 * Sends a one-time passcode to the customer's phone number.
 * Uses server console logging in local development; wire Twilio or a UAE SMS
 * gateway here by setting SMS_PROVIDER=twilio and the TWILIO_* env vars.
 */
export async function sendOtpSms({
  phoneNumber,
  code,
}: OtpMessage): Promise<void> {
  const provider = process.env.SMS_PROVIDER ?? "console";

  if (provider === "console") {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "SMS_PROVIDER cannot be 'console' in production. Configure a real SMS gateway.",
      );
    }
    console.info(`[Sahra Wear OTP][dev] ${phoneNumber} -> ${code}`);
    return;
  }

  if (provider === "twilio") {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM_NUMBER;

    if (!sid || !token || !from) {
      throw new Error(
        "Twilio SMS provider requires TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER.",
      );
    }

    const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`;
    const body = new URLSearchParams({
      To: phoneNumber,
      From: from,
      Body: `Your Sahra Wear verification code is ${code}.`,
    });

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Twilio SMS failed (${response.status}): ${errorText}`);
    }
    return;
  }

  throw new Error(`Unsupported SMS_PROVIDER: ${provider}`);
}
