import { NextRequest } from "next/server";
import { apiFallback } from "@/lib/api-fallback";
import { backendFetch } from "@/lib/backend-client";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;

  return backendFetch(req, `/api/orders/${token}/cancel/`, {
    method: "POST",
    fallbackDetail: apiFallback(req, "generic"),
  });
}
