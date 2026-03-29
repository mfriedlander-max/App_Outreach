"use client";

import { useState } from "react";
import { Save, User, CreditCard } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { PLAN_LIMITS } from "@/lib/constants";

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const [bio, setBio] = useState(user?.profile_bio ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile_bio: bio }),
      });
      const data = await res.json();
      if (data.success) {
        updateUser(data.data);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } finally {
      setSaving(false);
    }
  }

  const planInfo = PLAN_LIMITS[user?.plan_tier ?? "free"];

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-2xl font-bold text-white">Settings</h1>

      <div className="space-y-6">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <User className="h-4 w-4 text-accent" />
            <h2 className="font-semibold text-white">Profile</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="settings-name" className="mb-1 block text-sm text-muted-foreground">Name</label>
              <input
                id="settings-name"
                type="text"
                value={user?.name ?? ""}
                readOnly
                className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label htmlFor="settings-email" className="mb-1 block text-sm text-muted-foreground">Email</label>
              <input
                id="settings-email"
                type="text"
                value={user?.email ?? ""}
                readOnly
                className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label htmlFor="settings-bio" className="mb-1 block text-sm text-muted-foreground">Bio</label>
              <textarea
                id="settings-bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-all hover:bg-accent/90 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saved ? "Saved!" : saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-accent" />
            <h2 className="font-semibold text-white">Plan</h2>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-white">{planInfo.label} Plan</p>
              <p className="text-sm text-muted-foreground">
                {planInfo.emails_per_month} emails/month &middot; {planInfo.regens_per_draft} regens/draft
              </p>
            </div>
            {user?.plan_tier === "free" && (
              <a
                href="/pricing"
                className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-all hover:bg-accent/90"
              >
                Upgrade
              </a>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-4 font-semibold text-white">Email Style Preferences</h2>
          <div className="space-y-3">
            {[
              "Always include my title/role",
              "Never mention my age",
              "Sign off with first name only",
            ].map((pref) => (
              <label key={pref} className="flex items-center gap-3 text-sm text-foreground">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-border accent-accent"
                />
                {pref}
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
