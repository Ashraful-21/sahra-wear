import { CollectionsManager } from "@/features/admin/components/collections-manager";
import { requireStaffPage } from "@/features/auth/lib/guards";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminCollectionsPage() {
  await requireStaffPage([ROLES.MANAGER, ROLES.SUPER_ADMIN]);

  const collections = await prisma.collection.findMany({
    orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-espresso">
          Collections
        </h1>
        <p className="mt-1 text-sm text-espresso-soft">
          Curate seasonal edits: New In, Ramadan &amp; Eid, National Day,
          Summer, and Sale.
        </p>
      </div>
      <CollectionsManager collections={collections} />
    </div>
  );
}
