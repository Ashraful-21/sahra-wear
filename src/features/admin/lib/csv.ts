import { z } from "zod";
import { aedToFils } from "./schemas";

export const CSV_REQUIRED_HEADERS = [
  "slug",
  "nameEn",
  "nameAr",
  "descriptionEn",
  "descriptionAr",
  "categorySlug",
  "sku",
  "size",
  "colorNameEn",
  "colorNameAr",
  "colorHex",
  "priceAed",
  "stockQty",
] as const;

export const csvRowSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  nameEn: z.string().trim().min(2),
  nameAr: z.string().trim().min(2),
  descriptionEn: z.string().trim().min(5),
  descriptionAr: z.string().trim().min(5),
  categorySlug: z.string().trim().min(1),
  collectionSlugs: z.string().trim().optional().default(""),
  sku: z.string().trim().min(2),
  size: z.string().trim().min(1),
  colorNameEn: z.string().trim().min(1),
  colorNameAr: z.string().trim().min(1),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/),
  priceAed: z.coerce.number().positive(),
  compareAtPriceAed: z
    .string()
    .trim()
    .optional()
    .transform((v) => {
      if (!v) return null;
      const n = Number(v);
      return Number.isFinite(n) && n > 0 ? n : null;
    }),
  stockQty: z.coerce.number().int().min(0),
  imageUrl: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && /^https?:\/\/.+/.test(v) ? v : null)),
  isFeatured: z
    .string()
    .trim()
    .optional()
    .transform((v) => v?.toLowerCase() === "true"),
  isActive: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v.toLowerCase() !== "false" : true)),
});

export interface ParsedCsvRow {
  rowNumber: number;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  categorySlug: string;
  collectionSlugs: string[];
  sku: string;
  size: string;
  colorNameEn: string;
  colorNameAr: string;
  colorHex: string;
  priceFils: number;
  compareAtPriceFils: number | null;
  stockQty: number;
  imageUrl: string | null;
  isFeatured: boolean;
  isActive: boolean;
}

export interface CsvParseResult {
  rows: ParsedCsvRow[];
  errors: { rowNumber: number; message: string }[];
  missingHeaders: string[];
}

/**
 * Splits a CSV string into rows and columns respecting quoted fields.
 */
export function parseCsvMatrix(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  const normalized = csvText.replace(/^\uFEFF/, "");

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i]!;
    const next = normalized[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim().length > 0));
}

export function parseProductCsv(csvText: string): CsvParseResult {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length === 0) {
    return {
      rows: [],
      errors: [{ rowNumber: 1, message: "CSV file is empty." }],
      missingHeaders: [],
    };
  }

  const headers = matrix[0]!.map((h) => h.trim());
  const missingHeaders = CSV_REQUIRED_HEADERS.filter(
    (req) => !headers.includes(req),
  );
  if (missingHeaders.length > 0) {
    return {
      rows: [],
      errors: [
        {
          rowNumber: 1,
          message: `Missing required headers: ${missingHeaders.join(", ")}`,
        },
      ],
      missingHeaders,
    };
  }

  const rows: ParsedCsvRow[] = [];
  const errors: { rowNumber: number; message: string }[] = [];

  for (let i = 1; i < matrix.length; i++) {
    const rawCells = matrix[i]!;
    const rawObj: Record<string, string> = {};
    headers.forEach((header, idx) => {
      rawObj[header] = rawCells[idx] ?? "";
    });

    const parsed = csvRowSchema.safeParse(rawObj);
    if (!parsed.success) {
      const msg = parsed.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
      errors.push({ rowNumber: i + 1, message: msg });
      continue;
    }

    const d = parsed.data;
    rows.push({
      rowNumber: i + 1,
      slug: d.slug,
      nameEn: d.nameEn,
      nameAr: d.nameAr,
      descriptionEn: d.descriptionEn,
      descriptionAr: d.descriptionAr,
      categorySlug: d.categorySlug,
      collectionSlugs: d.collectionSlugs
        ? d.collectionSlugs
            .split("|")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      sku: d.sku,
      size: d.size,
      colorNameEn: d.colorNameEn,
      colorNameAr: d.colorNameAr,
      colorHex: d.colorHex,
      priceFils: aedToFils(d.priceAed),
      compareAtPriceFils:
        d.compareAtPriceAed !== null ? aedToFils(d.compareAtPriceAed) : null,
      stockQty: d.stockQty,
      imageUrl: d.imageUrl,
      isFeatured: d.isFeatured,
      isActive: d.isActive,
    });
  }

  return { rows, errors, missingHeaders: [] };
}

export const CSV_TEMPLATE = [
  "slug,nameEn,nameAr,descriptionEn,descriptionAr,categorySlug,collectionSlugs,sku,size,colorNameEn,colorNameAr,colorHex,priceAed,compareAtPriceAed,stockQty,imageUrl,isFeatured,isActive",
  'desert-linen-dress,Desert Linen Dress,فستان كتان صحراوي,Soft breathable linen modest dress.,فستان محتشم ناعم من الكتان الطبيعي.,women-modest-dresses,new-in|summer,SW-DRS-SND-M,M,Sand,رملي,#E8DCC8,540,620,12,https://res.cloudinary.com/demo/image/upload/sample.jpg,true,true',
].join("\n");
