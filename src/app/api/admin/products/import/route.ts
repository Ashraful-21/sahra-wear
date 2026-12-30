import { NextRequest, NextResponse } from "next/server";
import { requireStaffApi } from "@/features/auth/lib/guards";
import { parseProductCsv } from "@/features/admin/lib/csv";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const auth = await requireStaffApi([ROLES.MANAGER, ROLES.SUPER_ADMIN]);
  if (!auth.ok) {
    return auth.response;
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Please upload a valid CSV file." },
      { status: 400 },
    );
  }

  const csvText = await file.text();
  const parsed = parseProductCsv(csvText);

  if (parsed.missingHeaders.length > 0) {
    return NextResponse.json(
      {
        error: parsed.errors[0]?.message ?? "Invalid CSV headers.",
        errors: parsed.errors,
      },
      { status: 400 },
    );
  }

  const rowErrors = [...parsed.errors];
  let productsUpserted = 0;
  let variantsUpserted = 0;

  const categories = await prisma.category.findMany({
    select: { id: true, slug: true },
  });
  const categoryBySlug = new Map(categories.map((c) => [c.slug, c.id]));

  const collections = await prisma.collection.findMany({
    select: { id: true, slug: true },
  });
  const collectionBySlug = new Map(collections.map((c) => [c.slug, c.id]));

  const seenProductSlugs = new Set<string>();

  for (const row of parsed.rows) {
    const categoryId = categoryBySlug.get(row.categorySlug);
    if (!categoryId) {
      rowErrors.push({
        rowNumber: row.rowNumber,
        message: `Unknown categorySlug: "${row.categorySlug}"`,
      });
      continue;
    }

    try {
      await prisma.$transaction(async (tx) => {
        const product = await tx.product.upsert({
          where: { slug: row.slug },
          update: {
            nameEn: row.nameEn,
            nameAr: row.nameAr,
            descriptionEn: row.descriptionEn,
            descriptionAr: row.descriptionAr,
            categoryId,
            isFeatured: row.isFeatured,
            isActive: row.isActive,
          },
          create: {
            slug: row.slug,
            nameEn: row.nameEn,
            nameAr: row.nameAr,
            descriptionEn: row.descriptionEn,
            descriptionAr: row.descriptionAr,
            categoryId,
            isFeatured: row.isFeatured,
            isActive: row.isActive,
          },
        });

        if (!seenProductSlugs.has(row.slug)) {
          seenProductSlugs.add(row.slug);
          productsUpserted++;
        }

        for (const colSlug of row.collectionSlugs) {
          const collectionId = collectionBySlug.get(colSlug);
          if (!collectionId) continue;
          await tx.productCollection.upsert({
            where: {
              productId_collectionId: {
                productId: product.id,
                collectionId,
              },
            },
            update: {},
            create: {
              productId: product.id,
              collectionId,
            },
          });
        }

        await tx.productVariant.upsert({
          where: { sku: row.sku },
          update: {
            productId: product.id,
            size: row.size,
            colorNameEn: row.colorNameEn,
            colorNameAr: row.colorNameAr,
            colorHex: row.colorHex,
            priceFils: row.priceFils,
            compareAtPriceFils: row.compareAtPriceFils,
            stockQty: row.stockQty,
          },
          create: {
            productId: product.id,
            sku: row.sku,
            size: row.size,
            colorNameEn: row.colorNameEn,
            colorNameAr: row.colorNameAr,
            colorHex: row.colorHex,
            priceFils: row.priceFils,
            compareAtPriceFils: row.compareAtPriceFils,
            stockQty: row.stockQty,
          },
        });
        variantsUpserted++;

        if (row.imageUrl) {
          const existingImg = await tx.productImage.findFirst({
            where: { productId: product.id, url: row.imageUrl },
          });
          if (!existingImg) {
            await tx.productImage.create({
              data: {
                productId: product.id,
                url: row.imageUrl,
                altEn: row.nameEn,
                altAr: row.nameAr,
                isPrimary: false,
              },
            });
          }
        }
      });
    } catch (err) {
      rowErrors.push({
        rowNumber: row.rowNumber,
        message: err instanceof Error ? err.message : "Database error.",
      });
    }
  }

  return NextResponse.json({
    ok: true,
    productsUpserted,
    variantsUpserted,
    errors: rowErrors,
  });
}
