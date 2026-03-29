import { mockStore } from "@/lib/mock-data/store";

export function recordEmailOpen(emailId: string): boolean {
  const email = mockStore.getEmail(emailId);
  if (!email) return false;

  const isFirstOpen = !email.opened_at;
  mockStore.updateEmail(emailId, {
    status: email.status === "sent" ? "opened" : email.status,
    opened_at: email.opened_at ?? new Date().toISOString(),
    open_count: email.open_count + 1,
  });

  return isFirstOpen;
}

export function recordEmailReply(emailId: string): boolean {
  const email = mockStore.getEmail(emailId);
  if (!email) return false;

  mockStore.updateEmail(emailId, {
    status: "replied",
    replied_at: new Date().toISOString(),
  });

  return true;
}

export function markEmailBounced(emailId: string): void {
  mockStore.updateEmail(emailId, {
    status: "bounced",
  });
}
