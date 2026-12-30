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
  if (!process.env.DATABASE_URL) {
    return (
      <html lang="en" dir="ltr">
        <body className="flex min-h-screen items-center justify-center bg-warm-white px-6 text-espresso antialiased">
          <div className="w-full max-w-lg rounded-sm border border-border bg-white/90 p-8 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
              Sahra Wear Admin
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium text-espresso">
              Database not configured yet
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-espresso-soft">
              Admin authentication and catalog management require PostgreSQL.
              Add <code className="rounded bg-sand-light px-1.5 py-0.5 text-xs">DATABASE_URL</code>{" "}
              and{" "}
              <code className="rounded bg-sand-light px-1.5 py-0.5 text-xs">BETTER_AUTH_SECRET</code>{" "}
              to your <code className="rounded bg-sand-light px-1.5 py-0.5 text-xs">.env</code>{" "}
              file, then run:
            </p>
            <pre className="mt-4 overflow-x-auto rounded-sm bg-espresso p-4 text-xs text-warm-white">
{`Copy-Item .env.example .env
# Set DATABASE_URL (local PostgreSQL, Neon, or Supabase)
npm run db:migrate -- --name init
npm run db:seed`}
            </pre>
            <p className="mt-4 text-xs text-espresso-soft">
              Once seeded, restart <code className="rounded bg-sand-light px-1 py-0.5">npm run dev</code>{" "}
              and sign in at{" "}
              <Link
                href="/en/account/sign-in"
                className="font-medium text-terracotta underline"
              >
                /en/account/sign-in
              </Link>{" "}
              with <code className="rounded bg-sand-light px-1 py-0.5">admin@sahrawear.ae</code>.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/en"
                className="inline-flex h-10 items-center rounded-sm bg-espresso px-5 text-sm font-medium text-warm-white hover:bg-espresso-soft"
              >
                Back to storefront
              </Link>
            </div>
          </div>
        </body>
      </html>
    );
  }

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
