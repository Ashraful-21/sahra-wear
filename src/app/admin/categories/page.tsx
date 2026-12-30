import { CategoriesManager } from "@/features/admin/components/categories-manager";
import { requireStaffPage } from "@/features/auth/lib/guards";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminCategoriesPage() {
  await requireStaffPage([ROLES.MANAGER, ROLES.SUPER_ADMIN]);

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-espresso">
          Categories
        </h1>
        <p className="mt-1 text-sm text-espresso-soft">
          Organize bilingual departments and subcategories (Women, Men, Kids,
          Accessories).
        </p>
      </div>
      <CategoriesManager categories={categories} />
    </div>
  );
}
