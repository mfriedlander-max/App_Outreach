import { getAnthropicClient } from "@/lib/ai/client";
import { PERSON_DISCOVERY_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { MOCK_DISCOVERED_PEOPLE } from "@/lib/mock-data/ai-responses";
import { AI_MODELS } from "@/lib/constants";
import type { DiscoveredPerson } from "@/types/api";
import type { User } from "@/types/database";

export async function discoverPeople(
  query: string,
  industry: string | undefined,
  roleType: string | undefined,
  user: User
): Promise<DiscoveredPerson[]> {
  const anthropic = getAnthropicClient();
  if (!anthropic) {
    return MOCK_DISCOVERED_PEOPLE.filter((p) => {
      if (!industry) return true;
      const lowerIndustry = industry.toLowerCase();
      return (
        p.company.toLowerCase().includes(lowerIndustry) ||
        p.description.toLowerCase().includes(lowerIndustry)
      );
    }).slice(0, 5);
  }

  const userContext = [
    `User background: ${user.profile_bio}`,
    `Schools: ${user.schools.map((s) => s.name).join(", ")}`,
    `Locations: ${user.locations.map((l) => l.city).join(", ")}`,
    `Companies: ${user.companies.map((c) => c.name).join(", ")}`,
    `Interests: ${user.interests.join(", ")}`,
  ].join("\n");

  const prompt = [
    `Query: ${query}`,
    industry ? `Industry: ${industry}` : "",
    roleType ? `Role type: ${roleType}` : "",
    "",
    `User context (for warm connection matching):\n${userContext}`,
    "",
    "Find 3-5 real people matching this description. Return a JSON array.",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const message = await anthropic.messages.create({
      model: AI_MODELS.discovery,
      max_tokens: 1500,
      system: PERSON_DISCOVERY_SYSTEM_PROMPT,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed.map((p: Record<string, unknown>) => ({
        name: p.name ?? "",
        title: p.title ?? "",
        company: p.company ?? "",
        description: p.description ?? "",
        email_status: "searching" as const,
        warm_connections: Array.isArray(p.warm_connection_potential)
          ? p.warm_connection_potential
          : p.warm_connection_potential
            ? [p.warm_connection_potential]
            : [],
      }));
    }
  } catch {
    // Fall back to mock data
  }

  return MOCK_DISCOVERED_PEOPLE.slice(0, 5);
}
