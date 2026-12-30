import { z } from "zod";
import { ALL_ROLES } from "@/lib/permissions";

/**
 * Converts a decimal AED amount (e.g. 199.50) to exact integer fils (19950).
 * Always performed on the server to prevent floating-point drift.
 */
export function aedToFils(aed: number): number {
  return Math.round(aed * 100);
}

const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers, and hyphens.");

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^https?:\/\/.+/.test(val),
    "Must be a valid http(s) URL.",
  )
  .optional()
  .transform((val) => (val && val.length > 0 ? val : null));

const optionalTextSchema = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val && val.length > 0 ? val : null));

export const categorySchema = z.object({
  id: z.string().optional(),
  slug: slugSchema,
  nameEn: z.string().trim().min(2).max(120),
  nameAr: z.string().trim().min(2).max(120),
  descriptionEn: optionalTextSchema,
  descriptionAr: optionalTextSchema,
  imageUrl: optionalUrlSchema,
  parentId: optionalTextSchema,
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const collectionSchema = z.object({
  id: z.string().optional(),
  slug: slugSchema,
  nameEn: z.string().trim().min(2).max(120),
  nameAr: z.string().trim().min(2).max(120),
  descriptionEn: optionalTextSchema,
  descriptionAr: optionalTextSchema,
  imageUrl: optionalUrlSchema,
  startsAt: z
    .string()
    .optional()
    .transform((v) => (v ? new Date(v) : null)),
  endsAt: z
    .string()
    .optional()
    .transform((v) => (v ? new Date(v) : null)),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const variantInputSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(2).max(64),
  size: z.string().trim().min(1).max(32),
  colorNameEn: z.string().trim().min(1).max(64),
  colorNameAr: z.string().trim().min(1).max(64),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex color like #E8DCC8."),
  priceAed: z.coerce.number().positive().max(1000000),
  compareAtPriceAed: z
    .union([z.coerce.number().positive().max(1000000), z.literal(""), z.null()])
    .optional()
    .transform((val) => (typeof val === "number" ? val : null)),
  stockQty: z.coerce.number().int().min(0).max(100000),
  lowStockThreshold: z.coerce.number().int().min(0).max(1000).default(3),
  isActive: z.boolean().default(true),
});

export const imageInputSchema = z.object({
  id: z.string().optional(),
  url: z.string().trim().url("Valid image URL required."),
  cloudinaryPublicId: optionalTextSchema,
  altEn: z.string().trim().min(1).max(200),
  altAr: z.string().trim().min(1).max(200),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isPrimary: z.boolean().default(false),
});

export const productSchema = z.object({
  id: z.string().optional(),
  slug: slugSchema,
  nameEn: z.string().trim().min(2).max(180),
  nameAr: z.string().trim().min(2).max(180),
  descriptionEn: z.string().trim().min(5).max(5000),
  descriptionAr: z.string().trim().min(5).max(5000),
  materialEn: optionalTextSchema,
  materialAr: optionalTextSchema,
  careNotesEn: optionalTextSchema,
  careNotesAr: optionalTextSchema,
  categoryId: z.string().trim().min(1, "Category is required."),
  collectionIds: z.array(z.string().trim().min(1)).default([]),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  variants: z.array(variantInputSchema).min(1, "Add at least one variant."),
  images: z.array(imageInputSchema).default([]),
});

export const stockUpdateSchema = z.object({
  variantId: z.string().trim().min(1),
  stockQty: z.coerce.number().int().min(0).max(100000),
  lowStockThreshold: z.coerce.number().int().min(0).max(1000).optional(),
});

export const bannerSchema = z.object({
  id: z.string().optional(),
  titleEn: z.string().trim().min(2).max(160),
  titleAr: z.string().trim().min(2).max(160),
  subtitleEn: optionalTextSchema,
  subtitleAr: optionalTextSchema,
  ctaLabelEn: optionalTextSchema,
  ctaLabelAr: optionalTextSchema,
  ctaHref: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || v.startsWith("/") || /^https?:\/\/.+/.test(v),
      "Use a relative path (/...) or http(s) URL.",
    )
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  imageUrl: z.string().trim().url("Valid banner image URL required."),
  cloudinaryPublicId: optionalTextSchema,
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
  startsAt: z
    .string()
    .optional()
    .transform((v) => (v ? new Date(v) : null)),
  endsAt: z
    .string()
    .optional()
    .transform((v) => (v ? new Date(v) : null)),
});

export const staffRoleUpdateSchema = z.object({
  userId: z.string().trim().min(1),
  role: z.enum(ALL_ROLES),
});

export type CategoryInput = z.infer<typeof categorySchema>;
export type CollectionInput = z.infer<typeof collectionSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type BannerInput = z.infer<typeof bannerSchema>;
