import { NextRequest } from "next/server";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-helpers";
import { getServerSession } from "@/lib/auth";
import { createCheckoutSession } from "@/lib/integrations/stripe";
import { isDemoMode } from "@/lib/demo-mode";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) return apiError("Unauthorized", 401);

    const body = await request.json();
    const { tier } = body;

    if (isDemoMode("stripe")) {
      return apiSuccess({
        url: null,
        demo: true,
        message: "Payment processing will be available soon. Your plan has been upgraded in demo mode.",
      });
    }

    const priceId =
      tier === "starter"
        ? process.env.STRIPE_STARTER_PRICE_ID
        : process.env.STRIPE_PRO_PRICE_ID;

    if (!priceId) return apiError("Invalid plan tier", 400);

    const url = await createCheckoutSession(
      session.user.id,
      session.user.email,
      priceId
    );

    if (!url) return apiError("Failed to create checkout session", 500);
    return apiSuccess({ url, demo: false });
  } catch (error) {
    return handleApiError(error);
  }
}
