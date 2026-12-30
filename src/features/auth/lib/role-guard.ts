import {
  hasRoleAccess,
  normalizeRole,
  STAFF_ROLES,
  type AppRole,
} from "@/lib/permissions";

export interface AuthGuardResult {
  allowed: boolean;
  status: 200 | 401 | 403;
  reason?: "unauthenticated" | "forbidden";
  role: AppRole | null;
}

/**
 * Pure authorization evaluator for RBAC checks in pages, API routes, and tests.
 */
export function evaluateRoleGuard(
  userRole: string | null | undefined,
  isAuthenticated: boolean,
  allowedRoles: readonly AppRole[] = STAFF_ROLES,
): AuthGuardResult {
  if (!isAuthenticated) {
    return {
      allowed: false,
      status: 401,
      reason: "unauthenticated",
      role: null,
    };
  }

  const normalized = normalizeRole(userRole);
  if (!hasRoleAccess(normalized, allowedRoles)) {
    return {
      allowed: false,
      status: 403,
      reason: "forbidden",
      role: normalized,
    };
  }

  return {
    allowed: true,
    status: 200,
    role: normalized,
  };
}
