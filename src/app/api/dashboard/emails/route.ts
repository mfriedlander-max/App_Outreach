import { NextRequest } from "next/server";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-helpers";
import { getServerSession } from "@/lib/auth";
import { getSentEmails } from "@/lib/services/email-service";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) return apiError("Unauthorized", 401);

    const { searchParams } = new URL(request.url);
    const filter = searchParams.get("filter") ?? "all";

    let emails = getSentEmails(session.user.id);

    if (filter === "replied") {
      emails = emails.filter((e) => e.status === "replied");
    } else if (filter === "opened") {
      emails = emails.filter((e) => e.status === "opened");
    } else if (filter === "needs_followup") {
      emails = emails.filter(
        (e) => e.status === "opened" && !e.replied_at && e.open_count >= 2
      );
    }

    return apiSuccess(emails);
  } catch (error) {
    return handleApiError(error);
  }
}
