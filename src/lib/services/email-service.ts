import { getAnthropicClient } from "@/lib/ai/client";
import { EMAIL_DRAFTING_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { getMockEmailDraft } from "@/lib/mock-data/ai-responses";
import { mockStore } from "@/lib/mock-data/store";
import { AI_MODELS } from "@/lib/constants";
import type { User, Contact, Email, ToneSetting } from "@/types/database";

interface GenerateDraftParams {
  user: User;
  contact: Contact;
  tone: ToneSetting;
}

interface GenerateDraftResult {
  subject: string;
  body: string;
}

export async function generateEmailDraft(
  params: GenerateDraftParams
): Promise<GenerateDraftResult> {
  const { user, contact, tone } = params;

  const warmConnection = contact.research_cache?.warm_connections?.[0]?.detail;

  const anthropic = getAnthropicClient();
  if (!anthropic) {
    return getMockEmailDraft(
      contact.full_name,
      contact.company ?? "their company",
      tone.tone,
      user.name ?? "User",
      warmConnection
    );
  }

  const userContext = [
    `Sender name: ${user.name}`,
    `Sender bio: ${user.profile_bio}`,
    `Sender achievements: ${user.profile_achievements.join(", ")}`,
    `Sender schools: ${user.schools.map((s) => s.name).join(", ")}`,
    `Sender locations: ${user.locations.map((l) => `${l.city}, ${l.state_country}`).join("; ")}`,
    `Sender companies: ${user.companies.map((c) => `${c.name} (${c.role})`).join("; ")}`,
    `Sender interests: ${user.interests.join(", ")}`,
    `Outreach goals: ${user.outreach_goals.join(", ")}`,
  ].join("\n");

  const recipientContext = [
    `Recipient: ${contact.full_name}`,
    `Title: ${contact.title ?? "Unknown"}`,
    `Company: ${contact.company ?? "Unknown"}`,
    contact.research_cache?.bio_summary ? `Bio: ${contact.research_cache.bio_summary}` : "",
    contact.research_cache?.recent_tweets?.length
      ? `Recent tweets: ${contact.research_cache.recent_tweets.join("; ")}`
      : "",
    contact.research_cache?.recent_articles?.length
      ? `Recent articles: ${contact.research_cache.recent_articles.map((a) => `${a.title}: ${a.snippet}`).join("; ")}`
      : "",
    contact.research_cache?.podcast_mentions?.length
      ? `Podcast mentions: ${contact.research_cache.podcast_mentions.join("; ")}`
      : "",
    warmConnection ? `WARM CONNECTION: ${warmConnection}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const toneInstruction = tone.tone === "custom" && tone.custom_description
    ? `Tone: Custom — ${tone.custom_description}`
    : `Tone: ${tone.tone}`;

  const message = await anthropic.messages.create({
    model: AI_MODELS.drafting,
    max_tokens: 500,
    system: EMAIL_DRAFTING_SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `${userContext}\n\n${recipientContext}\n\n${toneInstruction}\n\nWrite a cold email from the sender to the recipient. Return JSON with "subject" and "body" fields.`,
      },
    ],
  });

  try {
    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return { subject: parsed.subject, body: parsed.body };
    }
  } catch {
    // Fall through to mock
  }

  return getMockEmailDraft(
    contact.full_name,
    contact.company ?? "their company",
    tone.tone,
    user.name ?? "User",
    warmConnection
  );
}

export function createDraftEmail(
  userId: string,
  contactId: string,
  subject: string,
  body: string
): Email {
  return mockStore.createEmail({
    user_id: userId,
    contact_id: contactId,
    subject,
    body,
    status: "draft",
    sent_at: null,
    opened_at: null,
    open_count: 0,
    replied_at: null,
    gmail_message_id: null,
  });
}

export function getDrafts(userId: string): (Email & { contact?: Contact })[] {
  const drafts = mockStore.getDraftsByUser(userId);
  return drafts.map((draft) => ({
    ...draft,
    contact: draft.contact_id ? mockStore.getContact(draft.contact_id) ?? undefined : undefined,
  }));
}

export function getSentEmails(userId: string): (Email & { contact?: Contact })[] {
  const sent = mockStore.getSentByUser(userId);
  return sent.map((email) => ({
    ...email,
    contact: email.contact_id ? mockStore.getContact(email.contact_id) ?? undefined : undefined,
  }));
}
