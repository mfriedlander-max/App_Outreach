import { NextRequest } from "next/server";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-helpers";
import { getServerSession } from "@/lib/auth";
import { findEmail } from "@/lib/services/email-finder";
import { findEmailSchema } from "@/types/api";
import { checkLookupRateLimit } from "@/lib/services/rate-limiter";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) return apiError("Unauthorized", 401);

    const body = await request.json();
    const { name, company } = findEmailSchema.parse(body);

    checkLookupRateLimit(session.user.id);

    const result = await findEmail(name, company);
    return apiSuccess(result);
  } catch (error) {
    return handleApiError(error);
  }
}
