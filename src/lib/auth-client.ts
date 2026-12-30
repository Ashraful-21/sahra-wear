"use client";

import { createAuthClient } from "better-auth/react";
import { adminClient, phoneNumberClient } from "better-auth/client/plugins";
import { ac, adminRoles } from "@/lib/permissions";

export const authClient = createAuthClient({
  plugins: [
    phoneNumberClient(),
    adminClient({
      ac,
      roles: adminRoles,
    }),
  ],
});
