export type CatalogSort = "newest" | "price_asc" | "price_desc" | "best_selling";

export interface CatalogFilterParams {
  categorySlug?: string;
  collectionSlug?: string;
  q?: string;
  size?: string;
  color?: string;
  minAed?: number;
  maxAed?: number;
  inStock?: boolean;
  sort: CatalogSort;
}

const VALID_SORTS: readonly CatalogSort[] = [
  "newest",
  "price_asc",
  "price_desc",
  "best_selling",
];

function getFirst(val: string | string[] | undefined): string | undefined {
  if (Array.isArray(val)) return val[0];
  return val;
}

export function parseCatalogFilters(
  searchParams: Record<string, string | string[] | undefined>,
): CatalogFilterParams {
  const rawSort = getFirst(searchParams.sort);
  const sort: CatalogSort = VALID_SORTS.includes(rawSort as CatalogSort)
    ? (rawSort as CatalogSort)
    : "newest";

  const minRaw = getFirst(searchParams.min);
  const maxRaw = getFirst(searchParams.max);
  const minAed = minRaw && Number(minRaw) >= 0 ? Number(minRaw) : undefined;
  const maxAed = maxRaw && Number(maxRaw) >= 0 ? Number(maxRaw) : undefined;

  return {
    q: getFirst(searchParams.q)?.trim() || undefined,
    size: getFirst(searchParams.size)?.trim() || undefined,
    color: getFirst(searchParams.color)?.trim() || undefined,
    minAed,
    maxAed,
    inStock: getFirst(searchParams.inStock) === "true",
    sort,
  };
}

export interface ProductCardDto {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  categorySlug: string;
  categoryNameEn: string;
  categoryNameAr: string;
  isFeatured: boolean;
  minPriceFils: number;
  compareAtPriceFils: number | null;
  totalStock: number;
  primaryImageUrl: string | null;
  primaryImageAltEn: string;
  primaryImageAltAr: string;
  colors: { nameEn: string; nameAr: string; hex: string }[];
  sizes: string[];
  variants: {
    id: string;
    sku: string;
    size: string;
    colorNameEn: string;
    colorNameAr: string;
    colorHex: string;
    priceFils: number;
    compareAtPriceFils: number | null;
    stockQty: number;
  }[];
  orderCount: number;
  createdAt: string;
}

export function sortProductCards(
  products: ProductCardDto[],
  sort: CatalogSort,
): ProductCardDto[] {
  const copy = [...products];
  switch (sort) {
    case "price_asc":
      return copy.sort((a, b) => a.minPriceFils - b.minPriceFils);
    case "price_desc":
      return copy.sort((a, b) => b.minPriceFils - a.minPriceFils);
    case "best_selling":
      return copy.sort((a, b) => b.orderCount - a.orderCount);
    case "newest":
    default:
      return copy.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }
}

export function buildProductJsonLd(params: {
  name: string;
  description: string;
  imageUrl?: string | null;
  url: string;
  sku?: string;
  priceFils: number;
  inStock: boolean;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: params.name,
    description: params.description,
    image: params.imageUrl ? [params.imageUrl] : undefined,
    sku: params.sku,
    brand: {
      "@type": "Brand",
      name: "Sahra Wear",
    },
    offers: {
      "@type": "Offer",
      url: params.url,
      priceCurrency: "AED",
      price: (params.priceFils / 100).toFixed(2),
      availability: params.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };
}
