import { requireStaffPage } from "@/features/auth/lib/guards";
import { updateReturnStatusAction } from "@/features/admin/actions/operations";
import { ReturnStatus } from "@/generated/prisma/client";
import { STAFF_ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { formatAedFromFils } from "@/lib/utils";

export default async function AdminReturnsPage() {
  await requireStaffPage(STAFF_ROLES);

  const returns = await prisma.returnRequest.findMany({
    include: {
      order: { select: { orderNumber: true } },
      user: { select: { name: true, email: true } },
    },
    orderBy: { requestedAt: "desc" },
  });

  async function setStatus(formData: FormData) {
    "use server";
    const id = String(formData.get("id"));
    const status = String(formData.get("status")) as ReturnStatus;
    await updateReturnStatusAction(id, status);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-espresso">
          Exchange &amp; Returns
        </h1>
        <p className="mt-1 text-sm text-espresso-soft">
          Approve, reject, receive, or refund customer return requests.
        </p>
      </div>

      <div className="rounded-sm border border-border bg-white/80 p-5">
        {returns.length === 0 ? (
          <p className="text-sm text-espresso-soft">No return requests yet.</p>
        ) : (
          <div className="divide-y divide-border">
            {returns.map((ret) => (
              <div
                key={ret.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div className="space-y-1">
                  <p className="font-mono text-sm font-semibold">
                    {ret.returnNumber} • {ret.order.orderNumber}
                  </p>
                  <p className="text-xs text-espresso-soft">
                    {ret.user.name} ({ret.user.email}) •{" "}
                    {formatAedFromFils(ret.refundFils, "en")}
                  </p>
                  <p className="text-sm text-espresso">{ret.reason}</p>
                </div>

                <form action={setStatus} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={ret.id} />
                  <select
                    name="status"
                    defaultValue={ret.status}
                    className="h-9 rounded-sm border border-border bg-warm-white px-2 text-xs"
                  >
                    {Object.values(ReturnStatus).map((s) => (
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
