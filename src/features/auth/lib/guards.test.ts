import { describe, expect, it } from "vitest";
import { evaluateRoleGuard } from "./role-guard";
import { ROLES, STAFF_ROLES, isStaffRole } from "@/lib/permissions";

describe("RBAC and admin route guards", () => {
  it("returns 401 for unauthenticated users", () => {
    const result = evaluateRoleGuard(null, false, STAFF_ROLES);
    expect(result.allowed).toBe(false);
    expect(result.status).toBe(401);
    expect(result.reason).toBe("unauthenticated");
  });

  it("blocks customer role from admin routes with 403", () => {
    const result = evaluateRoleGuard(ROLES.CUSTOMER, true, STAFF_ROLES);
    expect(result.allowed).toBe(false);
    expect(result.status).toBe(403);
    expect(result.reason).toBe("forbidden");
    expect(isStaffRole(ROLES.CUSTOMER)).toBe(false);
  });

  it("blocks unknown role values by defaulting to customer", () => {
    const result = evaluateRoleGuard("unknown_role", true, STAFF_ROLES);
    expect(result.allowed).toBe(false);
    expect(result.status).toBe(403);
    expect(result.role).toBe(ROLES.CUSTOMER);
  });

  it("allows order_staff, manager, and super_admin on general staff routes", () => {
    for (const role of STAFF_ROLES) {
      const result = evaluateRoleGuard(role, true, STAFF_ROLES);
      expect(result.allowed).toBe(true);
      expect(result.status).toBe(200);
      expect(isStaffRole(role)).toBe(true);
    }
  });

  it("restricts super-admin-only routes from order_staff and manager", () => {
    expect(
      evaluateRoleGuard(ROLES.ORDER_STAFF, true, [ROLES.SUPER_ADMIN]).status,
    ).toBe(403);
    expect(
      evaluateRoleGuard(ROLES.MANAGER, true, [ROLES.SUPER_ADMIN]).status,
    ).toBe(403);
    expect(
      evaluateRoleGuard(ROLES.SUPER_ADMIN, true, [ROLES.SUPER_ADMIN]).allowed,
    ).toBe(true);
  });
});
