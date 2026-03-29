import { isDemoMode } from "@/lib/demo-mode";
import { MOCK_USER } from "@/lib/mock-data/seed-data";
import type { User } from "@/types/database";
import { mockStore } from "@/lib/mock-data/store";

const DEMO_SESSION_KEY = "cold-email-ai-demo-session";

export interface AuthSession {
  user: User;
  isDemo: boolean;
}

export function getDemoSession(): AuthSession {
  const user = mockStore.getUser(MOCK_USER.id) ?? MOCK_USER;
  return { user, isDemo: true };
}

export async function getServerSession(): Promise<AuthSession | null> {
  if (isDemoMode("supabase")) {
    return getDemoSession();
  }

  const { createServerSupabaseClient } = await import("@/lib/supabase/server");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return getDemoSession();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .single();

  if (!profile) return null;

  return { user: profile as User, isDemo: false };
}

export { DEMO_SESSION_KEY };
