import { requireStaffPage } from "@/features/auth/lib/guards";
import { moderateReviewAction } from "@/features/admin/actions/operations";
import { ReviewStatus } from "@/generated/prisma/client";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export default async function AdminReviewsPage() {
  await requireStaffPage([ROLES.MANAGER, ROLES.SUPER_ADMIN]);

  const reviews = await prisma.review.findMany({
    include: {
      product: { select: { nameEn: true } },
      user: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  async function moderate(formData: FormData) {
    "use server";
    const id = String(formData.get("id"));
    const status = String(formData.get("status")) as ReviewStatus;
    await moderateReviewAction(id, status);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-espresso">
          Reviews Moderation
        </h1>
        <p className="mt-1 text-sm text-espresso-soft">
          Approve or reject customer product reviews.
        </p>
      </div>

      <div className="rounded-sm border border-border bg-white/80 p-5">
        {reviews.length === 0 ? (
          <p className="text-sm text-espresso-soft">No reviews yet.</p>
        ) : (
          <div className="divide-y divide-border">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div className="max-w-xl space-y-1">
                  <p className="text-sm font-medium">
                    {rev.product.nameEn} — {"★".repeat(rev.rating)}
                  </p>
                  <p className="text-xs text-espresso-soft">
                    {rev.user.name}
                    {rev.verifiedPurchase ? " • Verified purchase" : ""}
                  </p>
                  <p className="text-sm text-espresso">{rev.body}</p>
                </div>

                <form action={moderate} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={rev.id} />
                  <select
                    name="status"
                    defaultValue={rev.status}
                    className="h-9 rounded-sm border border-border bg-warm-white px-2 text-xs"
                  >
                    {Object.values(ReviewStatus).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="h-9 rounded-sm bg-espresso px-3 text-xs font-medium text-warm-white hover:bg-espresso-soft"
                  >
                    Save
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
