"use client";

import { useLocale } from "next-intl";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

interface ReviewItem {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  verifiedPurchase: boolean;
  createdAt: string;
  user: { name: string };
}

export function ProductReviews({ productId }: { productId: string }) {
  const locale = useLocale() === "ar" ? "ar" : "en";
  const isAr = locale === "ar";
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<{ reviews: ReviewItem[] }>) : null))
      .then((data) => {
        if (data?.reviews) setReviews(data.reviews);
      })
      .catch(() => {
        // Ignore aborted or offline error
      });
    return () => controller.abort();
  }, [productId]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, title, body }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(
          data.error ??
            (isAr ? "يرجى تسجيل الدخول لإضافة تقييم." : "Please sign in to submit a review."),
        );
        return;
      }
      setMessage(
        isAr
          ? "تم إرسال تقييمك وسيظهر بعد المراجعة."
          : "Thank you! Your review has been submitted for moderation.",
      );
      setTitle("");
      setBody("");
      setRating(5);
    } catch {
      setError(isAr ? "حدث خطأ ما." : "Could not submit review right now.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-16 border-t border-border pt-12">
      <h2 className="font-serif text-3xl font-medium text-espresso">
        {isAr ? "تقييمات العملاء" : "Customer Reviews"} ({reviews.length})
      </h2>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <p className="rounded-sm border border-border bg-white/60 p-6 text-sm text-espresso-soft">
              {isAr
                ? "لا توجد تقييمات معتمدة بعد. كن أول من يشارك رأيه."
                : "No approved reviews yet. Be the first to share your thoughts."}
            </p>
          ) : (
            reviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-sm border border-border bg-white/70 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-espresso">
                    {rev.user.name}
                  </span>
                  <span className="text-xs text-terracotta">
                    {"★".repeat(rev.rating)}
                  </span>
                </div>
                {rev.title ? (
                  <h3 className="mt-2 text-sm font-semibold text-espresso">
                    {rev.title}
                  </h3>
                ) : null}
                <p className="mt-1 text-sm leading-relaxed text-espresso-soft">
                  {rev.body}
                </p>
              </article>
            ))
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-4 rounded-sm border border-border bg-sand-light/40 p-6"
        >
          <h3 className="font-serif text-xl font-medium text-espresso">
            {isAr ? "أضف تقييمك" : "Write a review"}
          </h3>

          {message ? (
            <p className="rounded-sm border border-border bg-white px-3 py-2 text-xs text-espresso">
              {message}
            </p>
          ) : null}
          {error ? (
            <p className="rounded-sm border border-terracotta/40 bg-terracotta/10 px-3 py-2 text-xs text-espresso">
              {error}
            </p>
          ) : null}

          <label className="block text-xs font-medium text-espresso">
            {isAr ? "التقييم" : "Rating"}
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-white px-3 text-sm"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {"★".repeat(n)} ({n}/5)
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-medium text-espresso">
            {isAr ? "عنوان مختصر (اختياري)" : "Title (optional)"}
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 h-10 w-full rounded-sm border border-border bg-white px-3 text-sm"
            />
          </label>

          <label className="block text-xs font-medium text-espresso">
            {isAr ? "رأيك بالمنتج" : "Your review"} *
            <textarea
              required
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="mt-1 w-full rounded-sm border border-border bg-white p-3 text-sm"
            />
          </label>

          <Button type="submit" disabled={submitting} className="w-full">
            {isAr ? "إرسال التقييم" : "Submit review"}
          </Button>
        </form>
      </div>
    </section>
  );
}
