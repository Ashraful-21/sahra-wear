"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { deleteBannerAction, saveBannerAction } from "../actions/catalog";
import { StatusBanner } from "./status-banner";

export interface BannerRow {
  id: string;
  titleEn: string;
  titleAr: string;
  subtitleEn: string | null;
  subtitleAr: string | null;
  ctaLabelEn: string | null;
  ctaLabelAr: string | null;
  ctaHref: string | null;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

const EMPTY_BANNER = {
  id: "",
  titleEn: "",
  titleAr: "",
  subtitleEn: "",
  subtitleAr: "",
  ctaLabelEn: "",
  ctaLabelAr: "",
  ctaHref: "/#collections",
  imageUrl: "",
  sortOrder: 0,
  isActive: true,
};

export function BannersManager({ banners }: { banners: BannerRow[] }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY_BANNER);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await saveBannerAction({
      ...form,
      id: form.id || undefined,
    });
    setSaving(false);

    if (!res.ok) {
      setFeedback({ tone: "error", message: res.message ?? "Save failed." });
      return;
    }

    setFeedback({
      tone: "success",
      message: form.id ? "Banner updated." : "Banner created.",
    });
    setForm(EMPTY_BANNER);
    router.refresh();
  }

  async function handleDelete(id: string) {
    const res = await deleteBannerAction(id);
    if (!res.ok) {
      setFeedback({ tone: "error", message: res.message ?? "Delete failed." });
      return;
    }
    setFeedback({ tone: "success", message: "Banner deleted." });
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
            {form.id ? "Edit banner" : "New homepage banner"}
          </h2>
          {form.id ? (
            <button
              type="button"
              onClick={() => setForm(EMPTY_BANNER)}
              className="text-xs font-medium text-terracotta hover:underline"
            >
              Cancel edit
            </button>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-medium text-espresso">
            Title (English) *
            <input
              required
              value={form.titleEn}
              onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Title (Arabic) *
            <input
              required
              dir="rtl"
              value={form.titleAr}
              onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Subtitle (English)
            <input
              value={form.subtitleEn}
              onChange={(e) => setForm({ ...form, subtitleEn: e.target.value })}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Subtitle (Arabic)
            <input
              dir="rtl"
              value={form.subtitleAr}
              onChange={(e) => setForm({ ...form, subtitleAr: e.target.value })}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            CTA Label (English)
            <input
              value={form.ctaLabelEn}
              onChange={(e) => setForm({ ...form, ctaLabelEn: e.target.value })}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            CTA Label (Arabic)
            <input
              dir="rtl"
              value={form.ctaLabelAr}
              onChange={(e) => setForm({ ...form, ctaLabelAr: e.target.value })}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Image URL *
            <input
              required
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://res.cloudinary.com/..."
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-espresso">
            Link Path / URL
            <input
              value={form.ctaHref}
              onChange={(e) => setForm({ ...form, ctaHref: e.target.value })}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-warm-white px-3 text-sm"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-espresso">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
                className="h-4 w-4 accent-terracotta"
              />
              Active
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-espresso">
              Order
              <input
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: Number(e.target.value) })
                }
                className="h-9 w-20 rounded-sm border border-border bg-warm-white px-2 text-sm"
              />
            </label>
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : form.id ? "Update banner" : "Create banner"}
          </Button>
        </div>
      </form>

      <div className="grid gap-4 sm:grid-cols-2">
        {banners.length === 0 ? (
          <p className="text-sm text-espresso-soft">
            No homepage banners yet. Create one above.
          </p>
        ) : (
          banners.map((b) => (
            <div
              key={b.id}
              className="rounded-sm border border-border bg-white/80 p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-medium text-espresso">{b.titleEn}</h3>
                  <p dir="rtl" className="mt-1 text-xs text-espresso-soft">
                    {b.titleAr}
                  </p>
                </div>
                <span
                  className={
                    b.isActive
                      ? "rounded-full bg-sand px-2 py-0.5 text-xs font-medium"
                      : "rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground"
                  }
                >
                  {b.isActive ? "Active" : "Hidden"}
                </span>
              </div>
              <p className="mt-3 truncate text-xs text-muted-foreground">
                {b.imageUrl}
              </p>
              <div className="mt-4 flex items-center gap-4 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      id: b.id,
                      titleEn: b.titleEn,
                      titleAr: b.titleAr,
                      subtitleEn: b.subtitleEn ?? "",
                      subtitleAr: b.subtitleAr ?? "",
                      ctaLabelEn: b.ctaLabelEn ?? "",
                      ctaLabelAr: b.ctaLabelAr ?? "",
                      ctaHref: b.ctaHref ?? "",
                      imageUrl: b.imageUrl,
                      sortOrder: b.sortOrder,
                      isActive: b.isActive,
                    })
                  }
                  className="font-medium text-espresso underline-offset-4 hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b.id)}
                  className="font-medium text-terracotta underline-offset-4 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
