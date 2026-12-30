export function StatusBanner({
  tone,
  message,
}: {
  tone: "success" | "error";
  message: string;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={
        tone === "error"
          ? "rounded-sm border border-terracotta/40 bg-terracotta/10 px-4 py-2.5 text-sm text-espresso"
          : "rounded-sm border border-border bg-sand-light px-4 py-2.5 text-sm text-espresso"
      }
    >
      {message}
    </div>
  );
}
