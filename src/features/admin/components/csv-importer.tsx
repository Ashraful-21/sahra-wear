"use client";

import { Download, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { StatusBanner } from "./status-banner";

interface ImportResponse {
  ok?: boolean;
  productsUpserted?: number;
  variantsUpserted?: number;
  error?: string;
  errors?: { rowNumber: number; message: string }[];
}

export function CsvImporter({ templateCsv }: { templateCsv: string }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ImportResponse | null>(null);

  function downloadTemplate() {
    const blob = new Blob([templateCsv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sahra-wear-products-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!file) return;
    setUploading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/admin/products/import", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as ImportResponse;
      setResult(json);
      if (json.ok) {
        router.refresh();
      }
    } catch {
      setResult({ error: "Network error while uploading CSV." });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-border bg-sand-light/60 p-5">
        <div>
          <h2 className="text-sm font-semibold text-espresso">
            Download CSV template
          </h2>
          <p className="mt-1 text-xs text-espresso-soft">
            Includes bilingual product fields, category/collection slugs,
            variant SKU, size, color, price in AED (converted to integer fils on
            the server), and stock.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={downloadTemplate}>
          <Download className="h-4 w-4" aria-hidden="true" />
          Download template
        </Button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-sm border border-border bg-white/80 p-5"
      >
        <label className="block text-sm font-medium text-espresso">
          Select CSV file
          <input
            type="file"
            accept=".csv,text/csv"
            required
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="mt-2 block w-full text-sm text-espresso-soft file:me-4 file:rounded-sm file:border-0 file:bg-sand file:px-4 file:py-2 file:text-xs file:font-semibold file:text-espresso hover:file:bg-sand/80"
          />
        </label>
        <Button type="submit" disabled={!file || uploading}>
          <Upload className="h-4 w-4" aria-hidden="true" />
          {uploading ? "Importing…" : "Upload & import"}
        </Button>
      </form>

      {result?.error ? (
        <StatusBanner tone="error" message={result.error} />
      ) : null}

      {result?.ok ? (
        <StatusBanner
          tone="success"
          message={`Import complete: ${result.productsUpserted ?? 0} product(s) and ${result.variantsUpserted ?? 0} variant(s) upserted.`}
        />
      ) : null}

      {result?.errors && result.errors.length > 0 ? (
        <div className="rounded-sm border border-terracotta/40 bg-white/80 p-5">
          <h3 className="text-sm font-semibold text-espresso">
            Row errors ({result.errors.length})
          </h3>
          <ul className="mt-3 space-y-1.5 text-xs text-espresso-soft">
            {result.errors.map((err, idx) => (
              <li key={idx}>
                <span className="font-mono font-semibold text-terracotta-dark">
                  Row {err.rowNumber}:
                </span>{" "}
                {err.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
