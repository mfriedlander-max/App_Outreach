import { mockStore } from "@/lib/mock-data/store";
import type { User } from "@/types/database";

export function getUser(userId: string): User | null {
  return mockStore.getUser(userId);
}

export function getUserByEmail(email: string): User | null {
  return mockStore.getUserByEmail(email);
}

export function createOrUpdateUser(data: Partial<User> & { email: string }): User {
  return mockStore.upsertUser(data);
}

export function updateUserProfile(userId: string, data: Partial<User>): User | null {
  return mockStore.updateUser(userId, data);
}

export function incrementEmailsUsed(userId: string): void {
  const user = mockStore.getUser(userId);
  if (user) {
    mockStore.updateUser(userId, {
      emails_used_this_month: user.emails_used_this_month + 1,
    });
  }
}
