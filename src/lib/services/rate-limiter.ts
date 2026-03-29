import { PLAN_LIMITS, GLOBAL_RATE_LIMITS } from "@/lib/constants";
import type { PlanTier } from "@/types/database";
import { RateLimitError } from "@/lib/errors";

const hourlyTracker = new Map<string, { count: number; resetAt: number }>();
const dailyTracker = new Map<string, { count: number; resetAt: number }>();

function checkWindow(
  tracker: Map<string, { count: number; resetAt: number }>,
  key: string,
  limit: number,
  windowMs: number
): void {
  const now = Date.now();
  const entry = tracker.get(key);

  if (!entry || now > entry.resetAt) {
    tracker.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  if (entry.count >= limit) {
    const minutesLeft = Math.ceil((entry.resetAt - now) / 60000);
    throw new RateLimitError(
      `Rate limit exceeded. Try again in ${minutesLeft} minute${minutesLeft === 1 ? "" : "s"}.`
    );
  }

  entry.count++;
}

export function checkSendRateLimit(userId: string): void {
  checkWindow(
    hourlyTracker,
    `send:${userId}`,
    GLOBAL_RATE_LIMITS.sends_per_hour,
    3600000
  );
}

export function checkLookupRateLimit(userId: string): void {
  checkWindow(
    dailyTracker,
    `lookup:${userId}`,
    GLOBAL_RATE_LIMITS.lookups_per_day,
    86400000
  );
}

export function checkDraftRateLimit(userId: string): void {
  checkWindow(
    dailyTracker,
    `draft:${userId}`,
    GLOBAL_RATE_LIMITS.drafts_per_day,
    86400000
  );
}

export function checkMonthlyEmailLimit(
  emailsUsed: number,
  planTier: PlanTier
): void {
  const limit = PLAN_LIMITS[planTier].emails_per_month;
  if (emailsUsed >= limit) {
    throw new RateLimitError(
      `Monthly email limit reached (${limit}). Upgrade your plan to send more.`
    );
  }
}

export function checkRegenLimit(
  regenCount: number,
  planTier: PlanTier
): void {
  const limit = PLAN_LIMITS[planTier].regens_per_draft;
  if (regenCount >= limit) {
    throw new RateLimitError(
      `Regeneration limit reached (${limit}). Edit manually or delete this draft.`
    );
  }
}

export function checkDiscoveryLimit(
  queriesUsed: number,
  planTier: PlanTier
): void {
  const limit = PLAN_LIMITS[planTier].discovery_queries_per_month;
  if (queriesUsed >= limit) {
    throw new RateLimitError(
      `Discovery limit reached (${limit}/month). Type names directly instead, or upgrade your plan.`
    );
  }
}
