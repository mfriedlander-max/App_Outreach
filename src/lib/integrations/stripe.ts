import Stripe from "stripe";
import { isDemoMode } from "@/lib/demo-mode";

let stripeInstance: Stripe | null = null;

export function getStripeClient(): Stripe | null {
  if (isDemoMode("stripe")) return null;

  if (!stripeInstance) {
    stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2026-02-25.clover",
    });
  }
  return stripeInstance;
}

export async function createCheckoutSession(
  userId: string,
  userEmail: string,
  priceId: string
): Promise<string | null> {
  const stripe = getStripeClient();
  if (!stripe) return null;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    customer_email: userEmail,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?upgrade=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?upgrade=cancelled`,
    metadata: { userId },
  });

  return session.url;
}
