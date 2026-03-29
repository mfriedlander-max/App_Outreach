import { apiSuccess, apiError, handleApiError } from "@/lib/api-helpers";
import { getServerSession } from "@/lib/auth";
import { getSentEmails } from "@/lib/services/email-service";

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) return apiError("Unauthorized", 401);

    const emails = getSentEmails(session.user.id);

    const stats = {
      sent: emails.filter((e) => ["sent", "opened", "replied", "bounced"].includes(e.status)).length,
      opened: emails.filter((e) => ["opened", "replied"].includes(e.status)).length,
      replied: emails.filter((e) => e.status === "replied").length,
      bounced: emails.filter((e) => e.status === "bounced").length,
    };

    return apiSuccess(stats);
  } catch (error) {
    return handleApiError(error);
  }
}
