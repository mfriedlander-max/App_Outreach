"use client";

import { useState, useEffect } from "react";
import { Send, RefreshCw, Trash2, Plus, ChevronDown } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { TONE_OPTIONS, PLAN_LIMITS } from "@/lib/constants";
import { MOCK_CONTACTS } from "@/lib/mock-data/seed-data";
import type { ToneOption } from "@/types/database";
import type { Contact } from "@/types/database";

interface Draft {
  id: string;
  contact_id: string;
  subject: string;
  body: string;
  status: string;
  contact?: Contact;
  regen_count: number;
}

export default function DraftsPage() {
  const { user } = useAuth();
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [selectedTone, setSelectedTone] = useState<ToneOption>("casual");
  const [showToneMenu, setShowToneMenu] = useState<string | null>(null);
  const [generatingFor, setGeneratingFor] = useState<string | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/dashboard/emails?filter=all");
        const data = await res.json();
        if (data.success) {
          const draftEmails = (data.data ?? [])
            .filter((e: Draft) => e.status === "draft")
            .map((e: Draft) => ({ ...e, regen_count: e.regen_count ?? 0 }));
          setDrafts(draftEmails);
        }
      } catch {
        setDrafts([]);
      }
    };
    load();
  }, []);

  async function loadDrafts() {
    try {
      const res = await fetch("/api/dashboard/emails?filter=all");
      const data = await res.json();
      if (data.success) {
        const draftEmails = (data.data ?? [])
          .filter((e: Draft) => e.status === "draft")
          .map((e: Draft) => ({ ...e, regen_count: e.regen_count ?? 0 }));
        setDrafts(draftEmails);
      }
    } catch {
      setDrafts([]);
    }
  }

  async function generateDraft(contactId: string) {
    setGeneratingFor(contactId);
    try {
      const res = await fetch("/api/emails/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact_id: contactId, tone: selectedTone }),
      });
      const data = await res.json();
      if (data.success) {
        setDrafts((prev) => [...prev, { ...data.data, regen_count: 0 }]);
      }
    } finally {
      setGeneratingFor(null);
    }
  }

  async function regenerateDraft(draftId: string, tone: ToneOption) {
    const draft = drafts.find((d) => d.id === draftId);
    if (!draft) return;

    setGeneratingFor(draftId);
    try {
      const res = await fetch(`/api/emails/${draftId}/regenerate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tone, _regen_count: draft.regen_count }),
      });
      const data = await res.json();
      if (data.success) {
        setDrafts((prev) =>
          prev.map((d) =>
            d.id === draftId
              ? { ...data.data, regen_count: (d.regen_count ?? 0) + 1 }
              : d
          )
        );
      }
    } finally {
      setGeneratingFor(null);
      setShowToneMenu(null);
    }
  }

  async function sendDraft(draftId: string) {
    setSendingId(draftId);
    try {
      const res = await fetch(`/api/emails/${draftId}/send`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setDrafts((prev) => prev.filter((d) => d.id !== draftId));
      }
    } finally {
      setSendingId(null);
    }
  }

  function deleteDraft(draftId: string) {
    setDrafts((prev) => prev.filter((d) => d.id !== draftId));
  }

  function updateDraftField(draftId: string, field: "subject" | "body", value: string) {
    setDrafts((prev) =>
      prev.map((d) => (d.id === draftId ? { ...d, [field]: value } : d))
    );
  }

  const maxRegens = PLAN_LIMITS[user?.plan_tier ?? "free"].regens_per_draft;
  const availableContacts = MOCK_CONTACTS.filter(
    (c) => c.email_address && !drafts.some((d) => d.contact_id === c.id)
  );

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Email Drafts</h1>
          <p className="text-sm text-muted-foreground">
            Review, edit, and send your personalized emails
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedTone}
            onChange={(e) => setSelectedTone(e.target.value as ToneOption)}
            className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none"
          >
            {TONE_OPTIONS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {availableContacts.length > 0 && (
        <div className="mb-6">
          <p className="mb-2 text-sm text-muted-foreground">
            Generate drafts for contacts:
          </p>
          <div className="flex flex-wrap gap-2">
            {availableContacts.map((contact) => (
              <button
                key={contact.id}
                type="button"
                onClick={() => generateDraft(contact.id)}
                disabled={generatingFor === contact.id}
                className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
              >
                <Plus className="h-3 w-3" />
                {contact.full_name}
                {generatingFor === contact.id && (
                  <RefreshCw className="h-3 w-3 animate-spin" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {drafts.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16">
            <p className="text-muted-foreground">No drafts yet</p>
            <p className="text-sm text-muted-foreground">
              Generate emails from the contacts above or go to Compose
            </p>
          </div>
        )}

        {drafts.map((draft) => (
          <div
            key={draft.id}
            className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-border/80"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                To: <span className="text-foreground">{draft.contact?.full_name ?? "Unknown"}</span>
                {draft.contact?.company && (
                  <span className="text-muted-foreground"> at {draft.contact.company}</span>
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {draft.regen_count}/{maxRegens} regenerations used
              </div>
            </div>

            <input
              type="text"
              value={draft.subject}
              onChange={(e) => updateDraftField(draft.id, "subject", e.target.value)}
              className="mb-2 w-full border-b border-border bg-transparent pb-2 text-sm font-medium text-white outline-none focus:border-accent"
              placeholder="Subject line..."
            />

            <textarea
              value={draft.body}
              onChange={(e) => updateDraftField(draft.id, "body", e.target.value)}
              rows={6}
              className="w-full resize-none bg-transparent text-sm leading-relaxed text-foreground outline-none"
              placeholder="Email body..."
            />

            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => sendDraft(draft.id)}
                  disabled={sendingId === draft.id}
                  className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-all hover:bg-accent/90 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sendingId === draft.id ? "Sending..." : "Send"}
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowToneMenu(showToneMenu === draft.id ? null : draft.id)}
                    disabled={draft.regen_count >= maxRegens || generatingFor === draft.id}
                    className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${generatingFor === draft.id ? "animate-spin" : ""}`} />
                    Regenerate
                    <ChevronDown className="h-3 w-3" />
                  </button>

                  {showToneMenu === draft.id && (
                    <div className="absolute left-0 top-full z-10 mt-1 w-56 rounded-lg border border-border bg-card p-1 shadow-xl">
                      {TONE_OPTIONS.filter((t) => t.value !== "custom").map((t) => (
                        <button
                          key={t.value}
                          type="button"
                          onClick={() => regenerateDraft(draft.id, t.value)}
                          className="flex w-full flex-col items-start rounded-md px-3 py-2 text-left transition-colors hover:bg-muted"
                        >
                          <span className="text-sm text-foreground">{t.label}</span>
                          <span className="text-xs text-muted-foreground">{t.description}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => deleteDraft(draft.id)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
