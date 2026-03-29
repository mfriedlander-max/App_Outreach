const PLACEHOLDER_VALUES: Record<string, string> = {
  NEXT_PUBLIC_SUPABASE_URL: "https://your-project.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "your-anon-key",
  SUPABASE_SERVICE_ROLE_KEY: "your-service-role-key",
  GOOGLE_CLIENT_ID: "your-google-client-id",
  GOOGLE_CLIENT_SECRET: "your-google-client-secret",
  ANTHROPIC_API_KEY: "your-anthropic-api-key",
  SKRAPP_API_KEY: "your-skrapp-api-key",
  STRIPE_SECRET_KEY: "sk_test_your-stripe-key",
  STRIPE_PUBLISHABLE_KEY: "pk_test_your-stripe-key",
};

function isPlaceholder(envVar: string): boolean {
  const value = process.env[envVar];
  if (!value) return true;
  const placeholder = PLACEHOLDER_VALUES[envVar];
  return placeholder ? value === placeholder : false;
}

export function isDemoMode(service?: string): boolean {
  if (service === "supabase") {
    return isPlaceholder("NEXT_PUBLIC_SUPABASE_URL") || isPlaceholder("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }
  if (service === "google") {
    return isPlaceholder("GOOGLE_CLIENT_ID");
  }
  if (service === "anthropic") {
    return isPlaceholder("ANTHROPIC_API_KEY");
  }
  if (service === "skrapp") {
    return isPlaceholder("SKRAPP_API_KEY");
  }
  if (service === "stripe") {
    return isPlaceholder("STRIPE_SECRET_KEY");
  }
  return Object.keys(PLACEHOLDER_VALUES).some(isPlaceholder);
}

export function getDemoServices(): string[] {
  return Object.keys(PLACEHOLDER_VALUES)
    .filter(isPlaceholder)
    .map((key) => {
      if (key.includes("SUPABASE")) return "supabase";
      if (key.includes("GOOGLE")) return "google";
      if (key.includes("ANTHROPIC")) return "anthropic";
      if (key.includes("SKRAPP")) return "skrapp";
      if (key.includes("STRIPE")) return "stripe";
      return key;
    })
    .filter((v, i, a) => a.indexOf(v) === i);
}
