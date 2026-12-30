"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "@/features/auth/lib/guards";
import { evaluateRoleGuard } from "@/features/auth/lib/role-guard";
import { ROLES, STAFF_ROLES, type AppRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import {
  aedToFils,
  bannerSchema,
  categorySchema,
  collectionSchema,
  productSchema,
  staffRoleUpdateSchema,
  stockUpdateSchema,
} from "../lib/schemas";

export interface ActionResult<T = unknown> {
  ok: boolean;
  message?: string;
  data?: T;
}

async function assertRole(allowedRoles: readonly AppRole[]) {
  const session = await getServerSession();
  const check = evaluateRoleGuard(
    session?.user?.role,
    Boolean(session),
    allowedRoles,
  );
  if (!check.allowed) {
    throw new Error(
      check.status === 401
        ? "Authentication required."
        : "You do not have permission to perform this action.",
    );
  }
  return session!;
}

const CATALOG_ROLES: readonly AppRole[] = [ROLES.MANAGER, ROLES.SUPER_ADMIN];

function formatError(err: unknown): string {
  if (err instanceof Error) {
    if (err.message.includes("Unique constraint")) {
      return "A record with that unique slug, SKU, or code already exists.";
    }
    return err.message;
  }
  return "Unexpected server error.";
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export async function saveCategoryAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    await assertRole(CATALOG_ROLES);
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message };
    }
    const { id, ...data } = parsed.data;
    const saved = id
      ? await prisma.category.update({ where: { id }, data })
      : await prisma.category.create({ data });

    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { ok: true, data: { id: saved.id } };
  } catch (err) {
    return { ok: false, message: formatError(err) };
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  try {
    await assertRole(CATALOG_ROLES);
    await prisma.category.delete({ where: { id } });
    revalidatePath("/admin/categories");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: formatError(err) };
  }
}

// ---------------------------------------------------------------------------
// Collections
// ---------------------------------------------------------------------------

export async function saveCollectionAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    await assertRole(CATALOG_ROLES);
    const parsed = collectionSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message };
    }
    const { id, ...data } = parsed.data;
    const saved = id
      ? await prisma.collection.update({ where: { id }, data })
      : await prisma.collection.create({ data });

    revalidatePath("/admin/collections");
    revalidatePath("/admin/products");
    return { ok: true, data: { id: saved.id } };
  } catch (err) {
    return { ok: false, message: formatError(err) };
  }
}

export async function deleteCollectionAction(
  id: string,
): Promise<ActionResult> {
  try {
    await assertRole(CATALOG_ROLES);
    await prisma.collection.delete({ where: { id } });
    revalidatePath("/admin/collections");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: formatError(err) };
  }
}

// ---------------------------------------------------------------------------
// Products (+ Variants + Images + Collections)
// ---------------------------------------------------------------------------

export async function saveProductAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    await assertRole(CATALOG_ROLES);
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return {
        ok: false,
        message: issue ? `${issue.path.join(".")}: ${issue.message}` : "Invalid product data.",
      };
    }

    const { id, collectionIds, variants, images, ...productData } = parsed.data;

    const saved = await prisma.$transaction(async (tx) => {
      const product = id
        ? await tx.product.update({
            where: { id },
            data: productData,
          })
        : await tx.product.create({
            data: productData,
          });

      // Replace collection links
      await tx.productCollection.deleteMany({
        where: { productId: product.id },
      });
      if (collectionIds.length > 0) {
        await tx.productCollection.createMany({
          data: collectionIds.map((collectionId, idx) => ({
            productId: product.id,
            collectionId,
            sortOrder: idx,
          })),
        });
      }

      // Sync variants (update existing by id/sku, create new, delete removed)
      const incomingIds = new Set(
        variants.map((v) => v.id).filter((v): v is string => Boolean(v)),
      );
      if (id) {
        await tx.productVariant.deleteMany({
          where: {
            productId: product.id,
            id: { notIn: Array.from(incomingIds) },
          },
        });
      }

      for (const variant of variants) {
        const variantPayload = {
          productId: product.id,
          sku: variant.sku,
          size: variant.size,
          colorNameEn: variant.colorNameEn,
          colorNameAr: variant.colorNameAr,
          colorHex: variant.colorHex,
          priceFils: aedToFils(variant.priceAed),
          compareAtPriceFils:
            variant.compareAtPriceAed !== null
              ? aedToFils(variant.compareAtPriceAed)
              : null,
          stockQty: variant.stockQty,
          lowStockThreshold: variant.lowStockThreshold,
          isActive: variant.isActive,
        };

        if (variant.id) {
          await tx.productVariant.update({
            where: { id: variant.id },
            data: variantPayload,
          });
        } else {
          await tx.productVariant.create({
            data: variantPayload,
          });
        }
      }

      // Replace product images
      await tx.productImage.deleteMany({ where: { productId: product.id } });
      if (images.length > 0) {
        const hasPrimary = images.some((img) => img.isPrimary);
        await tx.productImage.createMany({
          data: images.map((img, idx) => ({
            productId: product.id,
            url: img.url,
            cloudinaryPublicId: img.cloudinaryPublicId ?? null,
            altEn: img.altEn,
            altAr: img.altAr,
            sortOrder: idx,
            isPrimary: hasPrimary ? img.isPrimary : idx === 0,
          })),
        });
      }

      return product;
    });

    revalidatePath("/admin/products");
    revalidatePath("/admin/stock");
    revalidatePath("/admin");
    return { ok: true, data: { id: saved.id } };
  } catch (err) {
    return { ok: false, message: formatError(err) };
  }
}

export async function toggleProductActiveAction(
  id: string,
  isActive: boolean,
): Promise<ActionResult> {
  try {
    await assertRole(CATALOG_ROLES);
    await prisma.product.update({ where: { id }, data: { isActive } });
    revalidatePath("/admin/products");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: formatError(err) };
  }
}

// ---------------------------------------------------------------------------
// Stock Management (Order Staff, Manager, Super Admin)
// ---------------------------------------------------------------------------

export async function updateVariantStockAction(
  input: unknown,
): Promise<ActionResult> {
  try {
    await assertRole(STAFF_ROLES);
    const parsed = stockUpdateSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message };
    }
    const { variantId, stockQty, lowStockThreshold } = parsed.data;
    await prisma.productVariant.update({
      where: { id: variantId },
      data: {
        stockQty,
        ...(lowStockThreshold !== undefined ? { lowStockThreshold } : {}),
      },
    });
    revalidatePath("/admin/stock");
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: formatError(err) };
  }
}

// ---------------------------------------------------------------------------
// Homepage Banners (Manager, Super Admin)
// ---------------------------------------------------------------------------

export async function saveBannerAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  try {
    await assertRole(CATALOG_ROLES);
    const parsed = bannerSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message };
    }
    const { id, ...data } = parsed.data;
    const saved = id
      ? await prisma.homeBanner.update({ where: { id }, data })
      : await prisma.homeBanner.create({ data });

    revalidatePath("/admin/banners");
    revalidatePath("/en");
    revalidatePath("/ar");
    return { ok: true, data: { id: saved.id } };
  } catch (err) {
    return { ok: false, message: formatError(err) };
  }
}

export async function deleteBannerAction(id: string): Promise<ActionResult> {
  try {
    await assertRole(CATALOG_ROLES);
    await prisma.homeBanner.delete({ where: { id } });
    revalidatePath("/admin/banners");
    revalidatePath("/en");
    revalidatePath("/ar");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: formatError(err) };
  }
}

// ---------------------------------------------------------------------------
// Staff Roles (Super Admin ONLY)
// ---------------------------------------------------------------------------

export async function updateUserRoleAction(
  input: unknown,
): Promise<ActionResult> {
  try {
    const session = await assertRole([ROLES.SUPER_ADMIN]);
    const parsed = staffRoleUpdateSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message };
    }
    const { userId, role } = parsed.data;

    if (userId === session.user.id && role !== ROLES.SUPER_ADMIN) {
      return {
        ok: false,
        message: "You cannot remove your own super_admin role.",
      };
    }

    await prisma.user.update({
      where: { id: userId },
      data: { role },
    });
    revalidatePath("/admin/roles");
    return { ok: true };
  } catch (err) {
    return { ok: false, message: formatError(err) };
  }
}
