import { NextRequest, NextResponse } from "next/server";
import { loadCartDto } from "@/features/cart/lib/cart-server";
import {
  calculateCartTotals,
  UAE_EMIRATES,
  type UaeEmirate,
} from "@/features/cart/lib/pricing";

export async function GET(request: NextRequest) {
  const rawEmirate = request.nextUrl.searchParams.get("emirate") ?? "DUBAI";
  const emirate: UaeEmirate = UAE_EMIRATES.includes(rawEmirate as UaeEmirate)
    ? (rawEmirate as UaeEmirate)
    : "DUBAI";

  try {
    const cart = await loadCartDto(emirate);
    return NextResponse.json(cart);
  } catch {
    return NextResponse.json({
      id: null,
      itemCount: 0,
      couponCode: null,
      items: [],
      totals: calculateCartTotals({ items: [], emirate }),
    });
  }
}
