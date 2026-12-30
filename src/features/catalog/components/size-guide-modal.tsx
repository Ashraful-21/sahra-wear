"use client";

import { Ruler, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

const SIZE_ROWS = [
  { size: "XS / 50", bust: "82–86", waist: "64–68", length: "127 cm" },
  { size: "S / 52", bust: "86–90", waist: "68–72", length: "132 cm" },
  { size: "M / 54", bust: "90–96", waist: "72–78", length: "137 cm" },
  { size: "L / 56", bust: "96–102", waist: "78–84", length: "142 cm" },
  { size: "XL / 58", bust: "102–110", waist: "84–92", length: "147 cm" },
];

export function SizeGuideModal() {
  const t = useTranslations("product");
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-terracotta underline-offset-4 hover:underline"
      >
        <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
        {t("sizeGuide")}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t("sizeGuideTitle")}
        >
          <button
            type="button"
            aria-label={t("closeZoom")}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-espresso/45 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-w-lg rounded-sm border border-border bg-warm-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-medium text-espresso">
                {t("sizeGuideTitle")}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("closeZoom")}
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm hover:bg-sand-light"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-espresso-soft">
              {t("sizeGuideNote")}
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="border-b border-border uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="py-2 pe-3 text-start">{t("sizeColSize")}</th>
                    <th className="py-2 pe-3 text-start">{t("sizeColBust")}</th>
                    <th className="py-2 pe-3 text-start">{t("sizeColWaist")}</th>
                    <th className="py-2 text-start">{t("sizeColLength")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {SIZE_ROWS.map((row) => (
                    <tr key={row.size}>
                      <td className="py-2.5 pe-3 font-medium">{row.size}</td>
                      <td className="py-2.5 pe-3">{row.bust}</td>
                      <td className="py-2.5 pe-3">{row.waist}</td>
                      <td className="py-2.5">{row.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
