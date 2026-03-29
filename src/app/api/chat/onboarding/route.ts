import { NextRequest } from "next/server";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-helpers";
import { getServerSession } from "@/lib/auth";
import { getAnthropicClient } from "@/lib/ai/client";
import { ONBOARDING_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { getMockOnboardingResponse } from "@/lib/mock-data/ai-responses";
import { AI_MODELS } from "@/lib/constants";
import { chatMessageSchema } from "@/types/api";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) return apiError("Unauthorized", 401);

    const body = await request.json();
    const { message, step } = chatMessageSchema.parse(body);

    const anthropic = getAnthropicClient();
    if (!anthropic) {
      const mockResponse = getMockOnboardingResponse(step ?? "welcome", message);
      return apiSuccess(mockResponse);
    }

    const aiResponse = await anthropic.messages.create({
      model: AI_MODELS.onboarding,
      max_tokens: 300,
      system: ONBOARDING_SYSTEM_PROMPT,
      messages: [{ role: "user", content: message }],
    });

    const text = aiResponse.content[0].type === "text" ? aiResponse.content[0].text : "";

    return apiSuccess({
      id: `msg-${Date.now()}`,
      role: "assistant",
      content: text,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
