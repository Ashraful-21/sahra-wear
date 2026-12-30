"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { formatAedFromFils } from "@/lib/utils";
import {
  saveProductAction,
  toggleProductActiveAction,
} from "../actions/catalog";
import { StatusBanner } from "./status-banner";

interface OptionItem {
  id: string;
  nameEn: string;
  slug: string;
}

interface VariantFormItem {
  id?: string;
  sku: string;
  size: string;
  colorNameEn: string;
  colorNameAr: string;
  colorHex: string;
  priceAed: string;
  compareAtPriceAed: string;
  stockQty: string;
  lowStockThreshold: string;
  isActive: boolean;
}

interface ImageFormItem {
  url: string;
  cloudinaryPublicId?: string;
  altEn: string;
  altAr: string;
  isPrimary: boolean;
}

export interface ProductListItem {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  materialEn: string | null;
  materialAr: string | null;
  careNotesEn: string | null;
  careNotesAr: string | null;
  categoryId: string;
  categoryName: string;
  collectionIds: string[];
  isActive: boolean;
  isFeatured: boolean;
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
    lowStockThreshold: number;
    isActive: boolean;
  }[];
  images: {
    id: string;
    url: string;
    cloudinaryPublicId: string | null;
    altEn: string;
    altAr: string;
    isPrimary: boolean;
  }[];
}

function emptyVariant(): VariantFormItem {
  return {
    sku: "",
    size: "M",
    colorNameEn: "Sand",
    colorNameAr: "رملي",
    colorHex: "#E8DCC8",
    priceAed: "",
    compareAtPriceAed: "",
    stockQty: "0",
    lowStockThreshold: "3",
    isActive: true,
  };
}

function emptyImage(): ImageFormItem {
  return {
    url: "",
    altEn: "",
    altAr: "",
    isPrimary: false,
  };
}

export function ProductsManager({
  products,
  categories,
  collections,
}: {
  products: ProductListItem[];
  categories: OptionItem[];
  collections: OptionItem[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [descriptionAr, setDescriptionAr] = useState("");
  const [materialEn, setMaterialEn] = useState("");
  const [materialAr, setMaterialAr] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [collectionIds, setCollectionIds] = useState<string[]>([]);
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [variants, setVariants] = useState<VariantFormItem[]>([emptyVariant()]);
  const [images, setImages] = useState<ImageFormItem[]>([
    { ...emptyImage(), isPrimary: true },
  ]);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  function resetForm() {
    setEditingId(null);
    setSlug("");
    setNameEn("");
    setNameAr("");
    setDescriptionEn("");
    setDescriptionAr("");
    setMaterialEn("");
    setMaterialAr("");
    setCategoryId(categories[0]?.id ?? "");
    setCollectionIds([]);
    setIsActive(true);
    setIsFeatured(false);
    setVariants([emptyVariant()]);
    setImages([{ ...emptyImage(), isPrimary: true }]);
  }

  function loadProduct(p: ProductListItem) {
    setEditingId(p.id);
    setSlug(p.slug);
    setNameEn(p.nameEn);
    setNameAr(p.nameAr);
    setDescriptionEn(p.descriptionEn);
    setDescriptionAr(p.descriptionAr);
    setMaterialEn(p.materialEn ?? "");
    setMaterialAr(p.materialAr ?? "");
    setCategoryId(p.categoryId);
    setCollectionIds(p.collectionIds);
    setIsActive(p.isActive);
    setIsFeatured(p.isFeatured);
    setVariants(
      p.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        size: v.size,
        colorNameEn: v.colorNameEn,
        colorNameAr: v.colorNameAr,
        colorHex: v.colorHex,
        priceAed: String(v.priceFils / 100),
        compareAtPriceAed: v.compareAtPriceFils
          ? String(v.compareAtPriceFils / 100)
          : "",
        stockQty: String(v.stockQty),
        lowStockThreshold: String(v.lowStockThreshold),
        isActive: v.isActive,
      })),
    );
    setImages(
      p.images.length > 0
        ? p.images.map((img) => ({
            url: img.url,
            cloudinaryPublicId: img.cloudinaryPublicId ?? undefined,
            altEn: img.altEn,
            altAr: img.altAr,
            isPrimary: img.isPrimary,
          }))
        : [{ ...emptyImage(), isPrimary: true }],
    );
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleCloudinaryUpload(idx: number, file: File) {
    setUploadingIdx(idx);
    setFeedback(null);
    try {
      const sigRes = await fetch("/api/admin/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "sahra-wear/products" }),
      });
      const sig = (await sigRes.json()) as {
        cloudName?: string;
        apiKey?: string;
        timestamp?: number;
        folder?: string;
        signature?: string;
        error?: string;
      };
      if (!sigRes.ok || !sig.signature || !sig.cloudName || !sig.apiKey) {
        setFeedback({
          tone: "error",
          message:
            sig.error ??
            "Cloudinary is not configured yet — paste an image URL instead.",
        });
        return;
      }

      const data = new FormData();
      data.append("file", file);
      data.append("api_key", sig.apiKey);
      data.append("timestamp", String(sig.timestamp));
      data.append("folder", sig.folder ?? "sahra-wear/products");
      data.append("signature", sig.signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
        { method: "POST", body: data },
      );
      const uploaded = (await uploadRes.json()) as {
        secure_url?: string;
        public_id?: string;
        error?: { message?: string };
      };
      if (!uploadRes.ok || !uploaded.secure_url) {
        setFeedback({
          tone: "error",
          message: uploaded.error?.message ?? "Cloudinary upload failed.",
        });
        return;
      }

      setImages((prev) =>
        prev.map((img, i) =>
          i === idx
            ? {
                ...img,
                url: uploaded.secure_url!,
                cloudinaryPublicId: uploaded.public_id,
                altEn: img.altEn || nameEn,
                altAr: img.altAr || nameAr,
              }
            : img,
        ),
      );
      setFeedback({ tone: "success", message: "Image uploaded to Cloudinary." });
    } catch {
      setFeedback({ tone: "error", message: "Upload failed. Try again." });
    } finally {
      setUploadingIdx(null);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      id: editingId ?? undefined,
      slug,
      nameEn,
      nameAr,
      descriptionEn,
      descriptionAr,
      materialEn,
      materialAr,
      categoryId,
      collectionIds,
      isActive,
      isFeatured,
      variants: variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        size: v.size,
        colorNameEn: v.colorNameEn,
        colorNameAr: v.colorNameAr,
        colorHex: v.colorHex,
        priceAed: Number(v.priceAed),
        compareAtPriceAed: v.compareAtPriceAed
          ? Number(v.compareAtPriceAed)
          : null,
        stockQty: Number(v.stockQty),
        lowStockThreshold: Number(v.lowStockThreshold),
        isActive: v.isActive,
      })),
      images: images
        .filter((img) => img.url.trim().length > 0)
        .map((img, idx) => ({
          url: img.url.trim(),
          cloudinaryPublicId: img.cloudinaryPublicId,
          altEn: img.altEn.trim() || nameEn,
          altAr: img.altAr.trim() || nameAr,
          sortOrder: idx,
          isPrimary: img.isPrimary,
        })),
    };

    const result = await saveProductAction(payload);
    setSaving(false);

    if (!result.ok) {
      setFeedback({
        tone: "error",
        message: result.message ?? "Could not save product.",
      });
      return;
    }

    setFeedback({
      tone: "success",
      message: editingId
        ? "Bilingual product updated."
        : "Bilingual product published.",
    });
    resetForm();
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {feedback ? (
        <StatusBanner tone={feedback.tone} message={feedback.message} />
      ) : null}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-sm border border-border bg-white/80 p-5 sm:p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-espresso">
            {editingId ? "Edit product" : "Publish bilingual product"}
          </h2>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-terracotta hover:underline"
            >
              Cancel edit
            </button>
          ) : null}
        </div>

        {/* Basic Info */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-xs font-medium text-espresso">
            Slug *
            <input
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="sand-linen-open-abaya"
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Name (English) *
            <input
              required
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Name (Arabic) *
            <input
              required
              dir="rtl"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Category *
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-espresso">
            Material (English)
            <input
              value={materialEn}
              onChange={(e) => setMaterialEn(e.target.value)}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Material (Arabic)
            <input
              dir="rtl"
              value={materialAr}
              onChange={(e) => setMaterialAr(e.target.value)}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-medium text-espresso">
            Description (English) *
            <textarea
              required
              rows={3}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              className="mt-1 w-full rounded-sm border border-border bg-warm-white p-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Description (Arabic) *
            <textarea
              required
              dir="rtl"
              rows={3}
              value={descriptionAr}
              onChange={(e) => setDescriptionAr(e.target.value)}
              className="mt-1 w-full rounded-sm border border-border bg-warm-white p-3 text-sm"
            />
          </label>
        </div>

        {/* Collections */}
        <div>
          <p className="text-xs font-medium text-espresso">Collections</p>
          <div className="mt-2 flex flex-wrap gap-3">
            {collections.map((col) => {
              const checked = collectionIds.includes(col.id);
              return (
                <label
                  key={col.id}
                  className="inline-flex items-center gap-2 rounded-sm border border-border bg-warm-white px-3 py-1.5 text-xs font-medium text-espresso"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setCollectionIds((prev) =>
                        e.target.checked
                          ? [...prev, col.id]
                          : prev.filter((id) => id !== col.id),
                      )
                    }
                    className="h-3.5 w-3.5 accent-terracotta"
                  />
                  {col.nameEn}
                </label>
              );
            })}
          </div>
        </div>

        {/* Variants */}
        <div className="space-y-3 border-t border-border pt-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-espresso">
              Variants (prices in AED, incl. 5% VAT — stored as integer fils)
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setVariants((prev) => [...prev, emptyVariant()])}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add variant
            </Button>
          </div>

          {variants.map((variant, idx) => (
            <div
              key={idx}
              className="grid gap-3 rounded-sm border border-border bg-sand-light/40 p-3 sm:grid-cols-4 lg:grid-cols-8"
            >
              <input
                required
                placeholder="SKU"
                value={variant.sku}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((v, i) =>
                      i === idx ? { ...v, sku: e.target.value } : v,
                    ),
                  )
                }
                className="h-9 rounded-sm border border-border bg-warm-white px-2 text-xs font-mono"
              />
              <input
                required
                placeholder="Size"
                value={variant.size}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((v, i) =>
                      i === idx ? { ...v, size: e.target.value } : v,
                    ),
                  )
                }
                className="h-9 rounded-sm border border-border bg-warm-white px-2 text-xs"
              />
              <input
                required
                placeholder="Color EN"
                value={variant.colorNameEn}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((v, i) =>
                      i === idx ? { ...v, colorNameEn: e.target.value } : v,
                    ),
                  )
                }
                className="h-9 rounded-sm border border-border bg-warm-white px-2 text-xs"
              />
              <input
                required
                dir="rtl"
                placeholder="اللون"
                value={variant.colorNameAr}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((v, i) =>
                      i === idx ? { ...v, colorNameAr: e.target.value } : v,
                    ),
                  )
                }
                className="h-9 rounded-sm border border-border bg-warm-white px-2 text-xs"
              />
              <input
                required
                placeholder="#E8DCC8"
                value={variant.colorHex}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((v, i) =>
                      i === idx ? { ...v, colorHex: e.target.value } : v,
                    ),
                  )
                }
                className="h-9 rounded-sm border border-border bg-warm-white px-2 text-xs font-mono"
              />
              <input
                required
                type="number"
                step="0.01"
                min="0.01"
                placeholder="AED"
                value={variant.priceAed}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((v, i) =>
                      i === idx ? { ...v, priceAed: e.target.value } : v,
                    ),
                  )
                }
                className="h-9 rounded-sm border border-border bg-warm-white px-2 text-xs"
              />
              <input
                required
                type="number"
                min="0"
                placeholder="Stock"
                value={variant.stockQty}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((v, i) =>
                      i === idx ? { ...v, stockQty: e.target.value } : v,
                    ),
                  )
                }
                className="h-9 rounded-sm border border-border bg-warm-white px-2 text-xs"
              />
              <div className="flex items-center justify-end gap-2">
                {variants.length > 1 ? (
                  <button
                    type="button"
                    aria-label="Remove variant"
                    onClick={() =>
                      setVariants((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-terracotta hover:bg-terracotta/10"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        {/* Images */}
        <div className="space-y-3 border-t border-border pt-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-espresso">
              Product images (Cloudinary upload or URL)
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setImages((prev) => [...prev, emptyImage()])}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add image
            </Button>
          </div>

          {images.map((img, idx) => (
            <div
              key={idx}
              className="grid gap-3 rounded-sm border border-border bg-sand-light/40 p-3 sm:grid-cols-2 lg:grid-cols-5"
            >
              <input
                placeholder="https://res.cloudinary.com/..."
                value={img.url}
                onChange={(e) =>
                  setImages((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, url: e.target.value } : item,
                    ),
                  )
                }
                className="h-9 rounded-sm border border-border bg-warm-white px-2 text-xs lg:col-span-2"
              />
              <input
                placeholder="Alt text (EN)"
                value={img.altEn}
                onChange={(e) =>
                  setImages((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, altEn: e.target.value } : item,
                    ),
                  )
                }
                className="h-9 rounded-sm border border-border bg-warm-white px-2 text-xs"
              />
              <input
                dir="rtl"
                placeholder="النص البديل"
                value={img.altAr}
                onChange={(e) =>
                  setImages((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, altAr: e.target.value } : item,
                    ),
                  )
                }
                className="h-9 rounded-sm border border-border bg-warm-white px-2 text-xs"
              />
              <div className="flex items-center justify-between gap-2">
                <label className="cursor-pointer rounded-sm border border-border bg-warm-white px-2.5 py-1.5 text-xs font-medium text-espresso hover:bg-sand">
                  {uploadingIdx === idx ? "Uploading…" : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleCloudinaryUpload(idx, f);
                    }}
                  />
                </label>
                <label className="inline-flex items-center gap-1 text-xs">
                  <input
                    type="radio"
                    name="primaryImage"
                    checked={img.isPrimary}
                    onChange={() =>
                      setImages((prev) =>
                        prev.map((item, i) => ({
                          ...item,
                          isPrimary: i === idx,
                        })),
                      )
                    }
                    className="accent-terracotta"
                  />
                  Main
                </label>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
          <div className="flex items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-espresso">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-terracotta"
              />
              Published
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-espresso">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-terracotta"
              />
              Featured
            </label>
          </div>
          <Button type="submit" disabled={saving}>
            {saving
              ? "Saving…"
              : editingId
                ? "Update product"
                : "Publish product"}
          </Button>
        </div>
      </form>

      {/* Product List */}
      <div className="rounded-sm border border-border bg-white/80 p-5">
        <h2 className="text-base font-semibold text-espresso">
          Catalog ({products.length})
        </h2>
        {products.length === 0 ? (
          <p className="mt-4 text-sm text-espresso-soft">
            No products yet. Publish your first bilingual product above or use
            Bulk CSV.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-2 pe-4">Product (EN / AR)</th>
                  <th className="py-2 pe-4">Category</th>
                  <th className="py-2 pe-4">Price</th>
                  <th className="py-2 pe-4">Variants</th>
                  <th className="py-2 pe-4">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((p) => {
                  const minPrice = p.variants.reduce(
                    (min, v) => (v.priceFils < min ? v.priceFils : min),
                    p.variants[0]?.priceFils ?? 0,
                  );
                  const totalStock = p.variants.reduce(
                    (sum, v) => sum + v.stockQty,
                    0,
                  );
                  return (
                    <tr key={p.id}>
                      <td className="py-2.5 pe-4">
                        <div className="font-medium">{p.nameEn}</div>
                        <div dir="rtl" className="text-xs text-espresso-soft">
                          {p.nameAr}
                        </div>
                      </td>
                      <td className="py-2.5 pe-4 text-espresso-soft">
                        {p.categoryName}
                      </td>
                      <td className="py-2.5 pe-4">
                        {formatAedFromFils(minPrice, "en")}
                      </td>
                      <td className="py-2.5 pe-4 text-xs text-espresso-soft">
                        {p.variants.length} SKUs • {totalStock} in stock
                      </td>
                      <td className="py-2.5 pe-4">
                        <span
                          className={
                            p.isActive
                              ? "rounded-full bg-sand px-2 py-0.5 text-xs font-medium"
                              : "rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground"
                          }
                        >
                          {p.isActive ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => loadProduct(p)}
                          className="me-3 text-xs font-medium text-espresso underline-offset-4 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await toggleProductActiveAction(p.id, !p.isActive);
                            router.refresh();
                          }}
                          className="text-xs font-medium text-terracotta underline-offset-4 hover:underline"
                        >
                          {p.isActive ? "Unpublish" : "Publish"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
