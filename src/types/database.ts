export interface User {
  id: string;
  email: string;
  name: string | null;
  profile_bio: string | null;
  profile_achievements: string[];
  outreach_goals: string[];
  schools: SchoolEntry[];
  locations: LocationEntry[];
  companies: CompanyEntry[];
  interests: string[];
  gmail_oauth_token: string | null;
  plan_tier: PlanTier;
  emails_used_this_month: number;
  stripe_customer_id: string | null;
  created_at: string;
}

export interface SchoolEntry {
  name: string;
  type?: string;
  years?: string;
}

export interface LocationEntry {
  city: string;
  state_country?: string;
  context?: string;
}

export interface CompanyEntry {
  name: string;
  role?: string;
  years?: string;
}

export type PlanTier = "free" | "starter" | "pro";

export interface Contact {
  id: string;
  full_name: string;
  company: string | null;
  title: string | null;
  email_address: string | null;
  email_source: EmailSource | null;
  email_verified: boolean;
  research_cache: ResearchCache;
  research_updated_at: string | null;
  created_at: string;
}

export type EmailSource = "skrapp" | "hunter_fallback" | "scraped" | "manual";

export interface ResearchCache {
  recent_tweets?: string[];
  recent_articles?: ArticleReference[];
  podcast_mentions?: string[];
  bio_summary?: string;
  warm_connections?: WarmConnection[];
}

export interface ArticleReference {
  title: string;
  url?: string;
  snippet: string;
  date?: string;
}

export interface WarmConnection {
  type: "school" | "location" | "company" | "interest";
  detail: string;
}

export interface Email {
  id: string;
  user_id: string;
  contact_id: string | null;
  subject: string | null;
  body: string | null;
  status: EmailStatus;
  sent_at: string | null;
  opened_at: string | null;
  open_count: number;
  replied_at: string | null;
  gmail_message_id: string | null;
  created_at: string;
  // Joined fields (not in DB)
  contact?: Contact;
}

export type EmailStatus = "draft" | "sent" | "opened" | "replied" | "bounced";

export type ToneOption =
  | "casual"
  | "professional"
  | "bold"
  | "humble"
  | "custom";

export interface ToneSetting {
  tone: ToneOption;
  custom_description?: string;
}
