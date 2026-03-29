import type { PlanTier, ToneOption } from "@/types/database";

export const PLAN_LIMITS: Record<
  PlanTier,
  {
    emails_per_month: number;
    regens_per_draft: number;
    discovery_queries_per_month: number;
    label: string;
    price: number;
  }
> = {
  free: {
    emails_per_month: 5,
    regens_per_draft: 2,
    discovery_queries_per_month: 1,
    label: "Free",
    price: 0,
  },
  starter: {
    emails_per_month: 100,
    regens_per_draft: 3,
    discovery_queries_per_month: 5,
    label: "Starter",
    price: 15,
  },
  pro: {
    emails_per_month: 500,
    regens_per_draft: 5,
    discovery_queries_per_month: 20,
    label: "Pro",
    price: 49,
  },
};

export const GLOBAL_RATE_LIMITS = {
  sends_per_hour: 20,
  lookups_per_day: 50,
  drafts_per_day: 100,
} as const;

export const TONE_OPTIONS: { value: ToneOption; label: string; description: string }[] = [
  { value: "casual", label: "Casual & Friendly", description: "Like texting a friend of a friend" },
  { value: "professional", label: "Professional & Polished", description: "For corporate execs and VPs" },
  { value: "bold", label: "Bold & Direct", description: "For founders and investors who respect brevity" },
  { value: "humble", label: "Humble & Curious", description: "For asking advice from people you admire" },
  { value: "custom", label: "Custom", description: "Describe your own tone" },
];

export const FAILURE_CACHE_DAYS = 30;

export const AI_MODELS = {
  onboarding: "claude-haiku-4-5-20250315",
  drafting: "claude-haiku-4-5-20250315",
  research: "claude-haiku-4-5-20250315",
  discovery: "claude-sonnet-4-6-20250514",
} as const;
