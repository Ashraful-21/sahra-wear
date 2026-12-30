import { NextResponse } from "next/server";
import { requireStaffApi } from "@/features/auth/lib/guards";

export async function GET() {
  const result = await requireStaffApi();
  if (!result.ok) {
    return result.response;
  }

  return NextResponse.json({
    ok: true,
    user: {
      id: result.session.user.id,
      email: result.session.user.email,
      role: result.session.user.role,
    },
  });
}
