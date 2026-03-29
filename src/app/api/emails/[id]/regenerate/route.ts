import { NextRequest } from "next/server";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-helpers";
import { getServerSession } from "@/lib/auth";
import { generateEmailDraft } from "@/lib/services/email-service";
import { checkRegenLimit } from "@/lib/services/rate-limiter";
import { mockStore } from "@/lib/mock-data/store";
import type { ToneOption } from "@/types/database";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session) return apiError("Unauthorized", 401);

    const { id } = await params;
    const email = mockStore.getEmail(id);
    if (!email) return apiError("Email not found", 404);
    if (email.user_id !== session.user.id) return apiError("Unauthorized", 403);
    if (email.status !== "draft") return apiError("Can only regenerate drafts", 400);

    const body = await request.json().catch(() => ({}));
    const tone = (body.tone as ToneOption) ?? "casual";
    const customTone = body.custom_tone as string | undefined;

    const regenCount = (body._regen_count as number) ?? 0;
    checkRegenLimit(regenCount, session.user.plan_tier);

    const contact = email.contact_id ? mockStore.getContact(email.contact_id) : null;
    if (!contact) return apiError("Contact not found", 404);

    const draft = await generateEmailDraft({
      user: session.user,
      contact,
      tone: { tone, custom_description: customTone },
    });

    const updated = mockStore.updateEmail(id, {
      subject: draft.subject,
      body: draft.body,
    });

    return apiSuccess({ ...updated, contact });
  } catch (error) {
    return handleApiError(error);
  }
}
