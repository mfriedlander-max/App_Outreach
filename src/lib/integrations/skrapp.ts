import { isDemoMode } from "@/lib/demo-mode";
import { ExternalServiceError } from "@/lib/errors";
import { generateMockEmail } from "@/lib/utils";

interface SkrappResult {
  email: string;
  verified: boolean;
}

export async function findEmailViaSkrapp(
  firstName: string,
  lastName: string,
  company: string
): Promise<SkrappResult | null> {
  if (isDemoMode("skrapp")) {
    const mockEmail = generateMockEmail(firstName, company);
    return { email: mockEmail, verified: true };
  }

  try {
    const response = await fetch("https://api.skrapp.io/api/v2/find", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Access-Key": process.env.SKRAPP_API_KEY!,
      },
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName,
        company_name: company,
      }),
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new ExternalServiceError("Skrapp", `HTTP ${response.status}`);
    }

    const data = await response.json();

    if (data.email) {
      return {
        email: data.email,
        verified: data.verified ?? false,
      };
    }

    return null;
  } catch (error) {
    if (error instanceof ExternalServiceError) throw error;
    throw new ExternalServiceError(
      "Skrapp",
      error instanceof Error ? error.message : "Unknown error"
    );
  }
}
