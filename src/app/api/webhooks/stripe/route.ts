import { NextRequest, NextResponse } from "next/server";
import { getStripeClient } from "@/lib/integrations/stripe";
import { mockStore } from "@/lib/mock-data/store";
import type { PlanTier } from "@/types/database";

export async function POST(request: NextRequest) {
  const stripe = getStripeClient();
  if (!stripe) {
    return NextResponse.json({ received: true, demo: true });
  }

  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const userId = session.metadata?.userId;
        if (userId) {
          mockStore.updateUser(userId, {
            plan_tier: "starter",
            stripe_customer_id: typeof session.customer === "string" ? session.customer : null,
          });
        }
        break;
      }
      case "customer.subscription.deleted": {
        const subscription = event.data.object;
        const customerId = subscription.customer as string;
        const users = Array.from(
          { length: 100 },
          (_, i) => mockStore.getUser(`user-${i}`)
        ).filter(Boolean);
        for (const user of users) {
          if (user && user.stripe_customer_id === customerId) {
            mockStore.updateUser(user.id, { plan_tier: "free" });
          }
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Webhook error" }, { status: 400 });
  }
}
