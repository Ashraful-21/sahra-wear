import { RolesManager } from "@/features/admin/components/roles-manager";
import { requireStaffPage } from "@/features/auth/lib/guards";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminRolesPage() {
  const session = await requireStaffPage([ROLES.SUPER_ADMIN]);

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const rows = users.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-espresso">
          Staff Roles
        </h1>
        <p className="mt-1 text-sm text-espresso-soft">
          Assign customer, order staff, manager, and super admin permissions.
          Only Super Admins can access this page.
        </p>
      </div>
      <RolesManager users={rows} currentUserId={session.user.id} />
    </div>
  );
}
