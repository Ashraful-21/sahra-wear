import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { getAuth, type Session } from "@/lib/auth";
import {
  isStaffRole,
  normalizeRole,
  STAFF_ROLES,
  type AppRole,
} from "@/lib/permissions";
import { evaluateRoleGuard, type AuthGuardResult } from "./role-guard";

export async function getServerSession(): Promise<Session | null> {
  return getAuth().api.getSession({
    headers: await headers(),
  });
}

/**
 * Server Component / Page guard. Redirects unauthenticated users to sign-in.
 */
export async function requireSession(
  redirectTo = "/en/account/sign-in",
): Promise<Session> {
  const session = await getServerSession();
  if (!session) {
    redirect(redirectTo);
  }
  return session;
}

/**
 * Server Component / Layout guard for `/admin` routes.
 * Blocks customers and redirects to sign-in or home with forbidden flag.
 */
export async function requireStaffPage(
  allowedRoles: readonly AppRole[] = STAFF_ROLES,
): Promise<Session> {
  const session = await getServerSession();
  const check = evaluateRoleGuard(
    session?.user?.role,
    Boolean(session),
    allowedRoles,
  );

  if (!check.allowed) {
    if (check.status === 401) {
      redirect("/en/account/sign-in?next=/admin");
    }
    redirect("/en?error=forbidden");
  }

  return session!;
}

/**
 * API Route Handler guard for admin endpoints. Returns a 401/403 NextResponse
 * when blocked, or `{ session }` when authorized.
 */
export async function requireStaffApi(
  allowedRoles: readonly AppRole[] = STAFF_ROLES,
): Promise<
  | { ok: true; session: Session }
  | { ok: false; response: NextResponse }
> {
  const session = await getServerSession();
  const check = evaluateRoleGuard(
    session?.user?.role,
    Boolean(session),
    allowedRoles,
  );

  if (!check.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            check.status === 401
              ? "Authentication required."
              : "Insufficient permissions for this resource.",
        },
        { status: check.status },
      ),
    };
  }

  return { ok: true, session: session! };
}

export { evaluateRoleGuard, isStaffRole, normalizeRole, type AuthGuardResult };
