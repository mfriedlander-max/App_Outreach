import type { User, Contact, Email } from "@/types/database";
import { MOCK_USER, MOCK_CONTACTS, MOCK_EMAILS } from "./seed-data";

class MockStore {
  private users: Map<string, User> = new Map();
  private contacts: Map<string, Contact> = new Map();
  private emails: Map<string, Email> = new Map();

  constructor() {
    this.seed();
  }

  private seed() {
    this.users.set(MOCK_USER.id, { ...MOCK_USER });
    for (const c of MOCK_CONTACTS) this.contacts.set(c.id, { ...c });
    for (const e of MOCK_EMAILS) this.emails.set(e.id, { ...e });
  }

  getUser(id: string): User | null {
    return this.users.get(id) ?? null;
  }

  getUserByEmail(email: string): User | null {
    for (const user of this.users.values()) {
      if (user.email === email) return user;
    }
    return null;
  }

  upsertUser(data: Partial<User> & { email: string }): User {
    const existing = this.getUserByEmail(data.email);
    if (existing) {
      const updated = { ...existing, ...data };
      this.users.set(updated.id, updated);
      return updated;
    }
    const { email, ...rest } = data;
    const newUser: User = {
      id: `user-${Date.now()}`,
      email,
      name: rest.name ?? null,
      profile_bio: null,
      profile_achievements: [],
      outreach_goals: [],
      schools: [],
      locations: [],
      companies: [],
      interests: [],
      gmail_oauth_token: null,
      plan_tier: "free",
      emails_used_this_month: 0,
      stripe_customer_id: null,
      created_at: new Date().toISOString(),
      ...rest,
    };
    this.users.set(newUser.id, newUser);
    return newUser;
  }

  updateUser(id: string, data: Partial<User>): User | null {
    const user = this.users.get(id);
    if (!user) return null;
    const updated = { ...user, ...data };
    this.users.set(id, updated);
    return updated;
  }

  getContact(id: string): Contact | null {
    return this.contacts.get(id) ?? null;
  }

  findContactByName(name: string): Contact | null {
    const lower = name.toLowerCase();
    for (const contact of this.contacts.values()) {
      if (contact.full_name.toLowerCase().includes(lower)) return contact;
    }
    return null;
  }

  upsertContact(data: Partial<Contact> & { full_name: string }): Contact {
    const existing = this.findContactByName(data.full_name);
    if (existing) {
      const updated = { ...existing, ...data };
      this.contacts.set(updated.id, updated);
      return updated;
    }
    const { full_name, ...rest } = data;
    const newContact: Contact = {
      id: `contact-${Date.now()}`,
      full_name,
      company: null,
      title: null,
      email_address: null,
      email_source: null,
      email_verified: false,
      research_cache: {},
      research_updated_at: null,
      created_at: new Date().toISOString(),
      ...rest,
    };
    this.contacts.set(newContact.id, newContact);
    return newContact;
  }

  getAllContacts(): Contact[] {
    return Array.from(this.contacts.values());
  }

  getEmail(id: string): Email | null {
    return this.emails.get(id) ?? null;
  }

  getEmailsByUser(userId: string): Email[] {
    return Array.from(this.emails.values()).filter((e) => e.user_id === userId);
  }

  createEmail(data: Omit<Email, "id" | "created_at">): Email {
    const email: Email = {
      ...data,
      id: `email-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      created_at: new Date().toISOString(),
    };
    this.emails.set(email.id, email);
    return email;
  }

  updateEmail(id: string, data: Partial<Email>): Email | null {
    const email = this.emails.get(id);
    if (!email) return null;
    const updated = { ...email, ...data };
    this.emails.set(id, updated);
    return updated;
  }

  deleteEmail(id: string): boolean {
    return this.emails.delete(id);
  }

  getDraftsByUser(userId: string): Email[] {
    return this.getEmailsByUser(userId).filter((e) => e.status === "draft");
  }

  getSentByUser(userId: string): Email[] {
    return this.getEmailsByUser(userId).filter((e) => e.status !== "draft");
  }
}

export const mockStore = new MockStore();
