import { NextRequest } from "next/server";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-helpers";
import { getServerSession } from "@/lib/auth";
import { checkSendRateLimit, checkMonthlyEmailLimit } from "@/lib/services/rate-limiter";
import { incrementEmailsUsed } from "@/lib/services/user-service";
import { sendViaGmail } from "@/lib/integrations/gmail";
import { mockStore } from "@/lib/mock-data/store";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session) return apiError("Unauthorized", 401);

    const { id } = await params;
    const email = mockStore.getEmail(id);
    if (!email) return apiError("Email not found", 404);
    if (email.user_id !== session.user.id) return apiError("Unauthorized", 403);
    if (email.status !== "draft") return apiError("Email already sent", 400);

    checkSendRateLimit(session.user.id);
    checkMonthlyEmailLimit(session.user.emails_used_this_month, session.user.plan_tier);

    const contact = email.contact_id ? mockStore.getContact(email.contact_id) : null;
    if (!contact?.email_address) return apiError("No email address found for contact", 400);

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const trackingPixelUrl = `${appUrl}/api/track/${id}`;

    const result = await sendViaGmail({
      to: contact.email_address,
      subject: email.subject ?? "",
      body: email.body ?? "",
      trackingPixelUrl,
      accessToken: session.user.gmail_oauth_token ?? "",
    });

    mockStore.updateEmail(id, {
      status: "sent",
      sent_at: new Date().toISOString(),
      gmail_message_id: result.messageId,
    });

    incrementEmailsUsed(session.user.id);

    return apiSuccess({
      sent: true,
      demo: result.demo,
      messageId: result.messageId,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
