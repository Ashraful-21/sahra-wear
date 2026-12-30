"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  deleteCategoryAction,
  saveCategoryAction,
} from "../actions/catalog";
import { StatusBanner } from "./status-banner";

export interface CategoryRow {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string | null;
  descriptionAr: string | null;
  imageUrl: string | null;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
}

const EMPTY_FORM = {
  id: "",
  slug: "",
  nameEn: "",
  nameAr: "",
  descriptionEn: "",
  descriptionAr: "",
  imageUrl: "",
  parentId: "",
  sortOrder: 0,
  isActive: true,
};

export function CategoriesManager({
  categories,
}: {
  categories: CategoryRow[];
}) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const byId = new Map(categories.map((c) => [c.id, c]));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    const result = await saveCategoryAction({
      ...form,
      id: form.id || undefined,
      parentId: form.parentId || undefined,
    });
    setSaving(false);

    if (!result.ok) {
      setFeedback({ tone: "error", message: result.message ?? "Save failed." });
      return;
    }

    setFeedback({
      tone: "success",
      message: form.id ? "Category updated." : "Category created.",
    });
    setForm(EMPTY_FORM);
    router.refresh();
  }

  async function handleDelete(id: string) {
    setFeedback(null);
    const result = await deleteCategoryAction(id);
    if (!result.ok) {
      setFeedback({
        tone: "error",
        message: result.message ?? "Cannot delete category.",
      });
      return;
    }
    setFeedback({ tone: "success", message: "Category deleted." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {feedback ? (
        <StatusBanner tone={feedback.tone} message={feedback.message} />
      ) : null}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-sm border border-border bg-white/80 p-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-espresso">
            {form.id ? "Edit category" : "New category"}
          </h2>
          {form.id ? (
            <button
              type="button"
              onClick={() => setForm(EMPTY_FORM)}
              className="text-xs font-medium text-terracotta hover:underline"
            >
              Cancel edit
            </button>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-xs font-medium text-espresso">
            Slug *
            <input
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="women-abaya"
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Name (English) *
            <input
              required
              value={form.nameEn}
              onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
              placeholder="Abaya"
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Name (Arabic) *
            <input
              required
              dir="rtl"
              value={form.nameAr}
              onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
              placeholder="عبايات"
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Parent Category
            <select
              value={form.parentId}
              onChange={(e) => setForm({ ...form, parentId: e.target.value })}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            >
              <option value="">None (top-level)</option>
              {categories
                .filter((c) => c.id !== form.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn} ({c.slug})
                  </option>
                ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-espresso">
            Image URL
            <input
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://res.cloudinary.com/..."
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Sort Order
            <input
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) =>
                setForm({ ...form, sortOrder: Number(e.target.value) })
              }
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-espresso">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 accent-terracotta"
            />
            Active on storefront
          </label>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : form.id ? "Update category" : "Create category"}
          </Button>
        </div>
      </form>

      <div className="rounded-sm border border-border bg-white/80 p-5">
        <h2 className="text-base font-semibold text-espresso">
          Categories ({categories.length})
        </h2>
        {categories.length === 0 ? (
          <p className="mt-4 text-sm text-espresso-soft">
            No categories yet. Create your first department above.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="py-2 pe-4">Name (EN / AR)</th>
                  <th className="py-2 pe-4">Slug</th>
                  <th className="py-2 pe-4">Parent</th>
                  <th className="py-2 pe-4">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="py-2.5 pe-4">
                      <div className="font-medium">{cat.nameEn}</div>
                      <div dir="rtl" className="text-xs text-espresso-soft">
                        {cat.nameAr}
                      </div>
                    </td>
                    <td className="py-2.5 pe-4 font-mono text-xs">{cat.slug}</td>
                    <td className="py-2.5 pe-4 text-espresso-soft">
                      {cat.parentId ? (byId.get(cat.parentId)?.nameEn ?? "—") : "—"}
                    </td>
                    <td className="py-2.5 pe-4">
                      <span
                        className={
                          cat.isActive
                            ? "rounded-full bg-sand px-2 py-0.5 text-xs font-medium"
                            : "rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground"
                        }
                      >
                        {cat.isActive ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            id: cat.id,
                            slug: cat.slug,
                            nameEn: cat.nameEn,
                            nameAr: cat.nameAr,
                            descriptionEn: cat.descriptionEn ?? "",
                            descriptionAr: cat.descriptionAr ?? "",
                            imageUrl: cat.imageUrl ?? "",
                            parentId: cat.parentId ?? "",
                            sortOrder: cat.sortOrder,
                            isActive: cat.isActive,
                          })
                        }
                        className="me-3 text-xs font-medium text-espresso underline-offset-4 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cat.id)}
                        className="text-xs font-medium text-terracotta underline-offset-4 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
