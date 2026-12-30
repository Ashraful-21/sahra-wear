import { ProductsManager } from "@/features/admin/components/products-manager";
import { requireStaffPage } from "@/features/auth/lib/guards";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminProductsPage() {
  await requireStaffPage([ROLES.MANAGER, ROLES.SUPER_ADMIN]);

  const [products, categories, collections] = await Promise.all([
    prisma.product.findMany({
      include: {
        category: { select: { nameEn: true } },
        collections: { select: { collectionId: true } },
        variants: { orderBy: { sku: "asc" } },
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      select: { id: true, nameEn: true, slug: true },
      orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }],
    }),
    prisma.collection.findMany({
      select: { id: true, nameEn: true, slug: true },
      orderBy: [{ sortOrder: "asc" }, { nameEn: "asc" }],
    }),
  ]);

  const productItems = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    nameEn: p.nameEn,
    nameAr: p.nameAr,
    descriptionEn: p.descriptionEn,
    descriptionAr: p.descriptionAr,
    materialEn: p.materialEn,
    materialAr: p.materialAr,
    careNotesEn: p.careNotesEn,
    careNotesAr: p.careNotesAr,
    categoryId: p.categoryId,
    categoryName: p.category.nameEn,
    collectionIds: p.collections.map((c) => c.collectionId),
    isActive: p.isActive,
    isFeatured: p.isFeatured,
    variants: p.variants,
    images: p.images,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-espresso">
          Products
        </h1>
        <p className="mt-1 text-sm text-espresso-soft">
          Publish complete bilingual products with variants, AED prices (incl.
          5% VAT), stock, and Cloudinary images.
        </p>
      </div>
      <ProductsManager
        products={productItems}
        categories={categories}
        collections={collections}
      />
    </div>
  );
}
