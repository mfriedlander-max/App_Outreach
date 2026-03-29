import { z } from "zod/v4";

// API Response envelope
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// Chat message types
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  pills?: PillOption[];
  inputType?: "text" | "pills" | "number";
}

export interface PillOption {
  label: string;
  value: string;
  selected?: boolean;
}

// Person discovery
export interface DiscoveredPerson {
  name: string;
  title: string;
  company: string;
  description: string;
  email_status: "found" | "searching" | "not_found";
  email?: string;
  warm_connections?: string[];
  contact_id?: string;
}

// Email draft
export interface DraftEmail {
  id: string;
  contact_id: string;
  recipient_name: string;
  recipient_company: string;
  subject: string;
  body: string;
  tone: string;
  regen_count: number;
  max_regens: number;
  status: string;
}

// Dashboard stats
export interface DashboardStats {
  sent: number;
  opened: number;
  replied: number;
  bounced: number;
}

// Zod schemas for validation
export const profileUpdateSchema = z.object({
  name: z.string().optional(),
  profile_bio: z.string().optional(),
  profile_achievements: z.array(z.string()).optional(),
  outreach_goals: z.array(z.string()).optional(),
  schools: z
    .array(
      z.object({
        name: z.string(),
        type: z.string().optional(),
        years: z.string().optional(),
      })
    )
    .optional(),
  locations: z
    .array(
      z.object({
        city: z.string(),
        state_country: z.string().optional(),
        context: z.string().optional(),
      })
    )
    .optional(),
  companies: z
    .array(
      z.object({
        name: z.string(),
        role: z.string().optional(),
        years: z.string().optional(),
      })
    )
    .optional(),
  interests: z.array(z.string()).optional(),
});

export const findEmailSchema = z.object({
  name: z.string().min(1),
  company: z.string().optional(),
});

export const generateEmailSchema = z.object({
  contact_id: z.string().uuid(),
  tone: z.enum(["casual", "professional", "bold", "humble", "custom"]),
  custom_tone: z.string().optional(),
});

export const discoverSchema = z.object({
  query: z.string().min(1),
  industry: z.string().optional(),
  role_type: z.string().optional(),
  count: z.number().int().min(1).max(20).optional(),
});

export const sendEmailSchema = z.object({
  email_id: z.string().uuid(),
});

export const chatMessageSchema = z.object({
  message: z.string().min(1),
  conversation_id: z.string().optional(),
  step: z.string().optional(),
});
