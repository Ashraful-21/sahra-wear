export default function AdminLoading() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-center">
        <div
          aria-hidden="true"
          className="h-7 w-7 animate-spin rounded-full border-2 border-sand border-t-terracotta"
        />
        <p className="text-sm text-espresso-soft">Loading admin data…</p>
      </div>
    </div>
  );
}
