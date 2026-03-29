import { isDemoMode } from "@/lib/demo-mode";
import { findEmailViaSkrapp } from "@/lib/integrations/skrapp";
import { mockStore } from "@/lib/mock-data/store";
import { generateMockEmail } from "@/lib/utils";
import type { Contact } from "@/types/database";

interface FindEmailResult {
  contact: Contact;
  cached: boolean;
}

export async function findEmail(
  name: string,
  company?: string
): Promise<FindEmailResult> {
  const existingContact = mockStore.findContactByName(name);
  if (existingContact?.email_address) {
    return { contact: existingContact, cached: true };
  }

  const nameParts = name.trim().split(/\s+/);
  const firstName = nameParts[0] ?? "";
  const lastName = nameParts.slice(1).join(" ") || firstName;
  const companyName = company ?? "";

  let emailAddress: string | null = null;
  let emailSource: Contact["email_source"] = null;
  let emailVerified = false;

  if (isDemoMode("skrapp")) {
    emailAddress = generateMockEmail(firstName, companyName || "company");
    emailSource = "skrapp";
    emailVerified = true;
  } else {
    try {
      const result = await findEmailViaSkrapp(firstName, lastName, companyName);
      if (result) {
        emailAddress = result.email;
        emailSource = "skrapp";
        emailVerified = result.verified;
      }
    } catch {
      emailAddress = null;
    }
  }

  const contact = mockStore.upsertContact({
    full_name: name,
    company: companyName || null,
    email_address: emailAddress,
    email_source: emailSource,
    email_verified: emailVerified,
  });

  return { contact, cached: false };
}
