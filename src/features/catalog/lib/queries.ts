import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  DEMO_BANNER,
  DEMO_CATEGORIES,
  DEMO_COLLECTIONS,
  DEMO_PRODUCTS,
  filterDemoProducts,
  getDemoCategoryWithChildren,
  getDemoCollectionBySlug,
  getDemoProductDetailBySlug,
} from "./demo-data";
import {
  sortProductCards,
  type CatalogFilterParams,
  type ProductCardDto,
} from "./filters";

const productCardInclude = {
  category: { select: { slug: true, nameEn: true, nameAr: true } },
  variants: {
    where: { isActive: true },
    orderBy: { priceFils: "asc" as const },
  },
  images: {
    orderBy: [{ isPrimary: "desc" as const }, { sortOrder: "asc" as const }],
    take: 2,
  },
  _count: { select: { orderItems: true } },
} satisfies Prisma.ProductInclude;

type RawProductCard = Prisma.ProductGetPayload<{
  include: typeof productCardInclude;
}>;

function mapToCardDto(p: RawProductCard): ProductCardDto {
  const minVariant = p.variants[0];
  const colorMap = new Map<
    string,
    { nameEn: string; nameAr: string; hex: string }
  >();
  const sizeSet = new Set<string>();
  let totalStock = 0;

  for (const v of p.variants) {
    totalStock += v.stockQty;
    sizeSet.add(v.size);
    if (!colorMap.has(v.colorNameEn)) {
      colorMap.set(v.colorNameEn, {
        nameEn: v.colorNameEn,
        nameAr: v.colorNameAr,
        hex: v.colorHex,
      });
    }
  }

  const primaryImage = p.images[0];

  return {
    id: p.id,
    slug: p.slug,
    nameEn: p.nameEn,
    nameAr: p.nameAr,
    descriptionEn: p.descriptionEn,
    descriptionAr: p.descriptionAr,
    categorySlug: p.category.slug,
    categoryNameEn: p.category.nameEn,
    categoryNameAr: p.category.nameAr,
    isFeatured: p.isFeatured,
    minPriceFils: minVariant?.priceFils ?? 0,
    compareAtPriceFils: minVariant?.compareAtPriceFils ?? null,
    totalStock,
    primaryImageUrl: primaryImage?.url ?? null,
    primaryImageAltEn: primaryImage?.altEn ?? p.nameEn,
    primaryImageAltAr: primaryImage?.altAr ?? p.nameAr,
    colors: Array.from(colorMap.values()),
    sizes: Array.from(sizeSet),
    variants: p.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      size: v.size,
      colorNameEn: v.colorNameEn,
      colorNameAr: v.colorNameAr,
      colorHex: v.colorHex,
      priceFils: v.priceFils,
      compareAtPriceFils: v.compareAtPriceFils,
      stockQty: v.stockQty,
    })),
    orderCount: p._count.orderItems,
    createdAt: p.createdAt.toISOString(),
  };
}

export async function getActiveHomeBanners() {
  try {
    const banners = await prisma.homeBanner.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: 3,
    });
    return banners.length > 0 ? banners : [DEMO_BANNER];
  } catch {
    return [DEMO_BANNER];
  }
}

export async function getStorefrontHomeData() {
  try {
    const [banners, newArrivalsRaw, featuredRaw, bestSellersRaw] =
      await Promise.all([
        prisma.homeBanner.findMany({
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          take: 1,
        }),
        prisma.product.findMany({
          where: { isActive: true },
          include: productCardInclude,
          orderBy: { createdAt: "desc" },
          take: 4,
        }),
        prisma.product.findMany({
          where: { isActive: true, isFeatured: true },
          include: productCardInclude,
          orderBy: { createdAt: "desc" },
          take: 4,
        }),
        prisma.product.findMany({
          where: { isActive: true },
          include: productCardInclude,
          orderBy: { orderItems: { _count: "desc" } },
          take: 4,
        }),
      ]);

    const newArrivals = newArrivalsRaw.map(mapToCardDto);
    const featured = featuredRaw.map(mapToCardDto);
    const bestSellers = bestSellersRaw.map(mapToCardDto);

    return {
      banner: banners[0] ?? DEMO_BANNER,
      newArrivals:
        newArrivals.length > 0 ? newArrivals : DEMO_PRODUCTS.slice(0, 4),
      featured:
        featured.length > 0
          ? featured
          : DEMO_PRODUCTS.filter((p) => p.isFeatured).slice(0, 4),
      bestSellers:
        bestSellers.length > 0
          ? bestSellers
          : sortProductCards(DEMO_PRODUCTS, "best_selling").slice(0, 4),
    };
  } catch {
    return {
      banner: DEMO_BANNER,
      newArrivals: DEMO_PRODUCTS.slice(0, 4),
      featured: DEMO_PRODUCTS.filter((p) => p.isFeatured).slice(0, 4),
      bestSellers: sortProductCards(DEMO_PRODUCTS, "best_selling").slice(0, 4),
    };
  }
}

export async function getCategoryWithChildren(slug: string) {
  try {
    const category = await prisma.category.findUnique({
      where: { slug, isActive: true },
      include: {
        parent: { select: { slug: true, nameEn: true, nameAr: true } },
        children: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          select: { id: true, slug: true, nameEn: true, nameAr: true },
        },
      },
    });
    return category ?? getDemoCategoryWithChildren(slug);
  } catch {
    return getDemoCategoryWithChildren(slug);
  }
}

export async function getCollectionBySlug(slug: string) {
  try {
    const col = await prisma.collection.findUnique({
      where: { slug, isActive: true },
    });
    return col ?? getDemoCollectionBySlug(slug);
  } catch {
    return getDemoCollectionBySlug(slug);
  }
}

export async function queryCatalogProducts(
  filters: CatalogFilterParams,
): Promise<{
  products: ProductCardDto[];
  availableSizes: string[];
  availableColors: { nameEn: string; nameAr: string; hex: string }[];
}> {
  const where: Prisma.ProductWhereInput = { isActive: true };

  if (filters.categorySlug) {
    where.OR = [
      { category: { slug: filters.categorySlug } },
      { category: { parent: { slug: filters.categorySlug } } },
    ];
  }

  if (filters.collectionSlug) {
    where.collections = {
      some: { collection: { slug: filters.collectionSlug } },
    };
  }

  if (filters.q) {
    const query = filters.q;
    const searchClauses: Prisma.ProductWhereInput[] = [
      { nameEn: { contains: query, mode: "insensitive" } },
      { nameAr: { contains: query, mode: "insensitive" } },
      { descriptionEn: { contains: query, mode: "insensitive" } },
      { descriptionAr: { contains: query, mode: "insensitive" } },
      { variants: { some: { sku: { contains: query, mode: "insensitive" } } } },
      { category: { nameEn: { contains: query, mode: "insensitive" } } },
      { category: { nameAr: { contains: query, mode: "insensitive" } } },
    ];
    where.AND = [
      ...(Array.isArray(where.AND) ? where.AND : []),
      { OR: searchClauses },
    ];
  }

  const variantSome: Prisma.ProductVariantWhereInput = { isActive: true };
  if (filters.size) variantSome.size = filters.size;
  if (filters.color) {
    variantSome.OR = [
      { colorNameEn: { equals: filters.color, mode: "insensitive" } },
      { colorNameAr: { equals: filters.color, mode: "insensitive" } },
    ];
  }
  if (filters.inStock) variantSome.stockQty = { gt: 0 };
  if (filters.minAed !== undefined || filters.maxAed !== undefined) {
    variantSome.priceFils = {
      ...(filters.minAed !== undefined
        ? { gte: Math.round(filters.minAed * 100) }
        : {}),
      ...(filters.maxAed !== undefined
        ? { lte: Math.round(filters.maxAed * 100) }
        : {}),
    };
  }
  where.variants = { some: variantSome };

  try {
    const raw = await prisma.product.findMany({
      where,
      include: productCardInclude,
      take: 60,
    });
    if (raw.length === 0) {
      return filterDemoProducts(filters);
    }

    const mapped = raw.map(mapToCardDto);
    const sizeSet = new Set<string>();
    const colorMap = new Map<
      string,
      { nameEn: string; nameAr: string; hex: string }
    >();

    for (const p of mapped) {
      for (const s of p.sizes) sizeSet.add(s);
      for (const c of p.colors) colorMap.set(c.nameEn, c);
    }

    return {
      products: sortProductCards(mapped, filters.sort),
      availableSizes: Array.from(sizeSet).sort(),
      availableColors: Array.from(colorMap.values()),
    };
  } catch {
    return filterDemoProducts(filters);
  }
}

export async function getProductDetailBySlug(slug: string) {
  try {
    const product = await prisma.product.findUnique({
      where: { slug, isActive: true },
      include: {
        category: {
          select: {
            id: true,
            slug: true,
            nameEn: true,
            nameAr: true,
            parent: { select: { slug: true, nameEn: true, nameAr: true } },
          },
        },
        variants: {
          where: { isActive: true },
          orderBy: [{ priceFils: "asc" }, { size: "asc" }],
        },
        images: {
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
        },
      },
    });
    if (!product) {
      return getDemoProductDetailBySlug(slug);
    }

    const relatedRaw = await prisma.product.findMany({
      where: {
        isActive: true,
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      include: productCardInclude,
      take: 4,
    });

    return {
      product,
      related: relatedRaw.map(mapToCardDto),
    };
  } catch {
    return getDemoProductDetailBySlug(slug);
  }
}

export async function getSitemapEntities() {
  try {
    const [categories, collections, products] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.collection.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.product.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    if (categories.length === 0 && collections.length === 0 && products.length === 0) {
      const now = new Date();
      return {
        categories: DEMO_CATEGORIES.map((c) => ({ slug: c.slug, updatedAt: now })),
        collections: DEMO_COLLECTIONS.map((c) => ({ slug: c.slug, updatedAt: now })),
        products: DEMO_PRODUCTS.map((p) => ({ slug: p.slug, updatedAt: new Date(p.createdAt) })),
      };
    }

    return { categories, collections, products };
  } catch {
    const now = new Date();
    return {
      categories: DEMO_CATEGORIES.map((c) => ({ slug: c.slug, updatedAt: now })),
      collections: DEMO_COLLECTIONS.map((c) => ({ slug: c.slug, updatedAt: now })),
      products: DEMO_PRODUCTS.map((p) => ({ slug: p.slug, updatedAt: new Date(p.createdAt) })),
    };
  }
}
