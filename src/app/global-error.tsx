"use client";

import { useEffect } from "react";
import { captureError } from "@/lib/monitoring";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    captureError(error, { digest: error.digest });
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F2] px-6 text-center text-[#3B2F2A]">
        <h1 className="text-3xl font-semibold">Something went wrong</h1>
        <p className="mt-2 max-w-md text-sm text-[#5C4B44]">
          An unexpected error occurred. Please try again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-sm bg-[#3B2F2A] px-6 py-2.5 text-sm font-medium text-[#FAF7F2]"
        >
          Try again
        </button>
      </body>
    </html>
  );
}
