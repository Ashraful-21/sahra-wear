import { NextRequest, NextResponse } from "next/server";
import { requireStaffApi } from "@/features/auth/lib/guards";
import { createCloudinaryUploadSignature } from "@/features/admin/lib/cloudinary";
import { ROLES } from "@/lib/permissions";

export async function POST(request: NextRequest) {
  const auth = await requireStaffApi([ROLES.MANAGER, ROLES.SUPER_ADMIN]);
  if (!auth.ok) {
    return auth.response;
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      folder?: string;
    };
    const folder =
      body.folder === "sahra-wear/banners"
        ? "sahra-wear/banners"
        : "sahra-wear/products";

    const payload = createCloudinaryUploadSignature(folder);
    return NextResponse.json(payload);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to sign Cloudinary upload.",
      },
      { status: 503 },
    );
  }
}
