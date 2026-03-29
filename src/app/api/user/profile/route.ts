import { NextRequest } from "next/server";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-helpers";
import { getServerSession } from "@/lib/auth";
import { updateUserProfile } from "@/lib/services/user-service";
import { profileUpdateSchema } from "@/types/api";

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) return apiError("Unauthorized", 401);
    return apiSuccess(session.user);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) return apiError("Unauthorized", 401);

    const body = await request.json();
    const validated = profileUpdateSchema.parse(body);
    const updated = updateUserProfile(session.user.id, validated);

    if (!updated) return apiError("User not found", 404);
    return apiSuccess(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
