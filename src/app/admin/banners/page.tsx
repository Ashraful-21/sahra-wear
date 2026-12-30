import { BannersManager } from "@/features/admin/components/banners-manager";
import { requireStaffPage } from "@/features/auth/lib/guards";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminBannersPage() {
  await requireStaffPage([ROLES.MANAGER, ROLES.SUPER_ADMIN]);

  const banners = await prisma.homeBanner.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-espresso">
          Homepage Banners
        </h1>
        <p className="mt-1 text-sm text-espresso-soft">
          Control bilingual hero banners, call-to-action links, and display
          order.
        </p>
      </div>
      <BannersManager banners={banners} />
    </div>
  );
}
