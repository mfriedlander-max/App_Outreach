import { isDemoMode } from "@/lib/demo-mode";
import { ExternalServiceError } from "@/lib/errors";

interface SendEmailParams {
  to: string;
  subject: string;
  body: string;
  trackingPixelUrl?: string;
  accessToken: string;
}

interface SendResult {
  messageId: string;
  demo: boolean;
}

export async function sendViaGmail(params: SendEmailParams): Promise<SendResult> {
  if (isDemoMode("google")) {
    return {
      messageId: `demo-msg-${Date.now()}`,
      demo: true,
    };
  }

  const htmlBody = params.body.replace(/\n/g, "<br>") +
    (params.trackingPixelUrl
      ? `<img src="${params.trackingPixelUrl}" width="1" height="1" style="display:none" />`
      : "");

  const emailContent = [
    `To: ${params.to}`,
    `Subject: ${params.subject}`,
    "Content-Type: text/html; charset=utf-8",
    "",
    htmlBody,
  ].join("\r\n");

  const encodedMessage = Buffer.from(emailContent)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  try {
    const response = await fetch(
      "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${params.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ raw: encodedMessage }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ExternalServiceError(
        "Gmail",
        `HTTP ${response.status}: ${JSON.stringify(errorData)}`
      );
    }

    const data = await response.json();
    return {
      messageId: data.id,
      demo: false,
    };
  } catch (error) {
    if (error instanceof ExternalServiceError) throw error;
    throw new ExternalServiceError(
      "Gmail",
      error instanceof Error ? error.message : "Unknown error"
    );
  }
}
