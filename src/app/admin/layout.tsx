import Link from "next/link";
import type { ReactNode } from "react";
import { AdminNav } from "@/features/admin/components/admin-nav";
import { requireStaffPage } from "@/features/auth/lib/guards";
import { normalizeRole } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireStaffPage();
  const role = normalizeRole(session.user.role);

  return (
    <html lang="en" dir="ltr">
      <body className="min-h-screen bg-warm-white text-espresso antialiased">
        <header className="border-b border-border bg-sand-light">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5">
            <div className="flex items-center gap-4">
              <Link
                href="/admin"
                className="text-lg font-semibold tracking-wide text-espresso"
              >
                Sahra Wear Admin
              </Link>
              <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-espresso">
                {role.replace("_", " ")}
              </span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="hidden text-espresso-soft sm:inline">
                {session.user.email}
              </span>
              <Link
                href="/en"
                className="font-medium text-terracotta underline-offset-4 hover:underline"
              >
                View store
              </Link>
            </div>
          </div>
        </header>

        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-6 lg:flex-row lg:gap-8 lg:py-8">
          <aside className="w-full shrink-0 lg:w-56">
            <AdminNav role={role} />
          </aside>
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
