import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin, phoneNumber } from "better-auth/plugins";
import { sendOtpSms } from "@/features/auth/lib/sms";
import { ac, adminRoles, ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

function createAuth() {
  const socialProviders: NonNullable<
    Parameters<typeof betterAuth>[0]["socialProviders"]
  > = {};

  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    socialProviders.google = {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    };
  }

  if (process.env.APPLE_CLIENT_ID && process.env.APPLE_CLIENT_SECRET) {
    socialProviders.apple = {
      clientId: process.env.APPLE_CLIENT_ID,
      clientSecret: process.env.APPLE_CLIENT_SECRET,
      appBundleIdentifier: process.env.APPLE_APP_BUNDLE_IDENTIFIER,
    };
  }

  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: prismaAdapter(prisma, {
      provider: "postgresql",
    }),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
    socialProviders,
    user: {
      additionalFields: {
        preferredLocale: {
          type: "string",
          required: false,
          defaultValue: "en",
        },
      },
    },
    plugins: [
      phoneNumber({
        otpLength: 6,
        expiresIn: 300,
        sendOTP: async ({ phoneNumber: targetPhone, code }) => {
          await sendOtpSms({ phoneNumber: targetPhone, code });
        },
        signUpOnVerification: {
          getTempEmail: (phone) =>
            `${phone.replace(/[^\d]/g, "")}@phone.sahrawear.local`,
          getTempName: (phone) => phone,
        },
      }),
      admin({
        ac,
        roles: adminRoles,
        defaultRole: ROLES.CUSTOMER,
        adminRoles: [ROLES.SUPER_ADMIN, ROLES.MANAGER],
      }),
      nextCookies(),
    ],
  });
}

type AuthInstance = ReturnType<typeof createAuth>;

const globalForAuth = globalThis as unknown as {
  betterAuth?: AuthInstance;
};

/**
 * Lazily initialized Better Auth instance so `next build` can collect route
 * configs cleanly even before DATABASE_URL is configured.
 */
export function getAuth(): AuthInstance {
  if (!globalForAuth.betterAuth) {
    globalForAuth.betterAuth = createAuth();
  }
  return globalForAuth.betterAuth;
}

export type Session = AuthInstance["$Infer"]["Session"];
