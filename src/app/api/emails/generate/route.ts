import { NextRequest } from "next/server";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-helpers";
import { getServerSession } from "@/lib/auth";
import { generateEmailDraft, createDraftEmail } from "@/lib/services/email-service";
import { generateEmailSchema } from "@/types/api";
import { checkDraftRateLimit, checkMonthlyEmailLimit } from "@/lib/services/rate-limiter";
import { mockStore } from "@/lib/mock-data/store";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) return apiError("Unauthorized", 401);

    const body = await request.json();
    const { contact_id, tone, custom_tone } = generateEmailSchema.parse(body);

    checkDraftRateLimit(session.user.id);
    checkMonthlyEmailLimit(session.user.emails_used_this_month, session.user.plan_tier);

    const contact = mockStore.getContact(contact_id);
    if (!contact) return apiError("Contact not found", 404);

    const draft = await generateEmailDraft({
      user: session.user,
      contact,
      tone: { tone, custom_description: custom_tone },
    });

    const email = createDraftEmail(
      session.user.id,
      contact_id,
      draft.subject,
      draft.body
    );

    return apiSuccess({ ...email, contact });
  } catch (error) {
    return handleApiError(error);
  }
}
