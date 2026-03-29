import { NextRequest } from "next/server";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-helpers";
import { getServerSession } from "@/lib/auth";
import { discoverPeople } from "@/lib/services/discovery-service";
import { discoverSchema } from "@/types/api";
import { checkDiscoveryLimit } from "@/lib/services/rate-limiter";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) return apiError("Unauthorized", 401);

    const body = await request.json();
    const { query, industry, role_type } = discoverSchema.parse(body);

    checkDiscoveryLimit(0, session.user.plan_tier);

    const people = await discoverPeople(query, industry, role_type, session.user);
    return apiSuccess(people);
  } catch (error) {
    return handleApiError(error);
  }
}
