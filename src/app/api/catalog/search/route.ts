import { NextRequest, NextResponse } from "next/server";
import { queryCatalogProducts } from "@/features/catalog/lib/queries";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 1) {
    return NextResponse.json({ results: [] });
  }

  const { products } = await queryCatalogProducts({
    q,
    sort: "newest",
  });

  return NextResponse.json({
    results: products.slice(0, 8),
  });
}
