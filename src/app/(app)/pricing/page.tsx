"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { PLAN_LIMITS } from "@/lib/constants";
import type { PlanTier } from "@/types/database";

const TIERS: { tier: PlanTier; features: string[] }[] = [
  {
    tier: "free",
    features: [
      "5 emails per month",
      "2 regenerations per draft",
      "1 discovery query per month",
      "Basic email personalization",
    ],
  },
  {
    tier: "starter",
    features: [
      "100 emails per month",
      "3 regenerations per draft",
      "5 discovery queries per month",
      "Full email personalization",
      "Priority email finding",
    ],
  },
  {
    tier: "pro",
    features: [
      "500 emails per month",
      "5 regenerations per draft",
      "20 discovery queries per month",
      "Full email personalization",
      "Priority email finding",
      "Advanced analytics",
    ],
  },
];

export default function PricingPage() {
  const { user } = useAuth();
  const [upgrading, setUpgrading] = useState<PlanTier | null>(null);

  async function handleUpgrade(tier: PlanTier) {
    if (tier === "free" || tier === user?.plan_tier) return;
    setUpgrading(tier);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.data.url) {
          window.location.href = data.data.url;
        } else {
          alert(data.data.message ?? "Demo mode — upgrade simulated.");
        }
      }
    } finally {
      setUpgrading(null);
    }
  }

  return (
    <div className="p-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white">Choose Your Plan</h1>
          <p className="mt-2 text-muted-foreground">
            Start free. Upgrade when you&apos;re hooked.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {TIERS.map(({ tier, features }) => {
            const plan = PLAN_LIMITS[tier];
            const isCurrent = user?.plan_tier === tier;

            return (
              <div
                key={tier}
                className={`rounded-xl border p-6 transition-colors ${
                  tier === "starter"
                    ? "border-accent bg-accent/5"
                    : "border-border bg-card"
                }`}
              >
                {tier === "starter" && (
                  <span className="mb-4 inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                    Most Popular
                  </span>
                )}

                <h2 className="text-xl font-bold text-white">{plan.label}</h2>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-white">
                    ${plan.price}
                  </span>
                  {plan.price > 0 && (
                    <span className="text-muted-foreground">/month</span>
                  )}
                </div>

                <ul className="mt-6 space-y-3">
                  {features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleUpgrade(tier)}
                  disabled={isCurrent || tier === "free" || upgrading === tier}
                  className={`mt-6 w-full rounded-lg px-4 py-3 text-sm font-medium transition-all ${
                    isCurrent
                      ? "border border-border bg-muted text-muted-foreground"
                      : tier === "starter"
                        ? "bg-accent text-accent-foreground hover:bg-accent/90"
                        : "border border-border text-foreground hover:bg-muted"
                  } disabled:opacity-50`}
                >
                  {isCurrent ? "Current Plan" : upgrading === tier ? "Processing..." : tier === "free" ? "Free Forever" : `Upgrade to ${plan.label}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
