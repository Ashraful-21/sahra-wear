import { createAccessControl } from "better-auth/plugins/access";

/**
 * Sahra Wear RBAC roles (stored lowercase in Better Auth's `user.role` column).
 */
export const ROLES = {
  CUSTOMER: "customer",
  ORDER_STAFF: "order_staff",
  MANAGER: "manager",
  SUPER_ADMIN: "super_admin",
} as const;

export type AppRole = (typeof ROLES)[keyof typeof ROLES];

export const STAFF_ROLES: readonly AppRole[] = [
  ROLES.ORDER_STAFF,
  ROLES.MANAGER,
  ROLES.SUPER_ADMIN,
];

export const ALL_ROLES: readonly AppRole[] = [
  ROLES.CUSTOMER,
  ROLES.ORDER_STAFF,
  ROLES.MANAGER,
  ROLES.SUPER_ADMIN,
];

export const statements = {
  // Storefront & admin resource permissions
  catalog: ["read", "create", "update", "delete"],
  orders: ["read", "update", "cancel"],
  returns: ["read", "process", "refund"],
  coupons: ["read", "create", "update", "delete"],
  reviews: ["read", "moderate", "delete"],
  customers: ["read", "update"],
  // Better Auth admin plugin resource compatibility
  user: [
    "create",
    "list",
    "set-role",
    "ban",
    "impersonate",
    "delete",
    "set-password",
  ],
  session: ["list", "revoke", "delete"],
} as const;

export const ac = createAccessControl(statements);

export const customerRole = ac.newRole({
  catalog: ["read"],
});

export const orderStaffRole = ac.newRole({
  catalog: ["read"],
  orders: ["read", "update"],
  returns: ["read", "process"],
  customers: ["read"],
});

export const managerRole = ac.newRole({
  catalog: ["read", "create", "update", "delete"],
  orders: ["read", "update", "cancel"],
  returns: ["read", "process", "refund"],
  coupons: ["read", "create", "update", "delete"],
  reviews: ["read", "moderate", "delete"],
  customers: ["read", "update"],
});

export const superAdminRole = ac.newRole({
  catalog: ["read", "create", "update", "delete"],
  orders: ["read", "update", "cancel"],
  returns: ["read", "process", "refund"],
  coupons: ["read", "create", "update", "delete"],
  reviews: ["read", "moderate", "delete"],
  customers: ["read", "update"],
  user: [
    "create",
    "list",
    "set-role",
    "ban",
    "impersonate",
    "delete",
    "set-password",
  ],
  session: ["list", "revoke", "delete"],
});

export const adminRoles = {
  [ROLES.CUSTOMER]: customerRole,
  [ROLES.ORDER_STAFF]: orderStaffRole,
  [ROLES.MANAGER]: managerRole,
  [ROLES.SUPER_ADMIN]: superAdminRole,
};

export function normalizeRole(role?: string | null): AppRole {
  if (!role) return ROLES.CUSTOMER;
  const candidate = role.toLowerCase();
  if (ALL_ROLES.includes(candidate as AppRole)) {
    return candidate as AppRole;
  }
  return ROLES.CUSTOMER;
}

export function isStaffRole(role?: string | null): boolean {
  const normalized = normalizeRole(role);
  return STAFF_ROLES.includes(normalized);
}

export function hasRoleAccess(
  userRole: string | null | undefined,
  allowedRoles: readonly AppRole[],
): boolean {
  const normalized = normalizeRole(userRole);
  return allowedRoles.includes(normalized);
}
