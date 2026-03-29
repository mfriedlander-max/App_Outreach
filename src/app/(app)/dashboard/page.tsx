"use client";

import { useState, useEffect } from "react";
import { Send, Eye, MessageSquare, AlertTriangle, Mail } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { PLAN_LIMITS } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/utils";
import type { Email, Contact } from "@/types/database";

type FilterType = "all" | "replied" | "opened" | "needs_followup";

const STAT_CARDS = [
  { key: "sent", label: "Sent", icon: Send, color: "text-foreground" },
  { key: "opened", label: "Opened", icon: Eye, color: "text-accent" },
  { key: "replied", label: "Replied", icon: MessageSquare, color: "text-success" },
  { key: "bounced", label: "Bounced", icon: AlertTriangle, color: "text-destructive" },
] as const;

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  sent: { label: "Sent", className: "bg-foreground/10 text-foreground" },
  opened: { label: "Opened", className: "bg-accent/10 text-accent" },
  replied: { label: "Replied", className: "bg-success/10 text-success" },
  bounced: { label: "Bounced", className: "bg-destructive/10 text-destructive" },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ sent: 0, opened: 0, replied: 0, bounced: 0 });
  const [emails, setEmails] = useState<(Email & { contact?: Contact })[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((data) => data.success && setStats(data.data));

    fetch(`/api/dashboard/emails?filter=${filter}`)
      .then((r) => r.json())
      .then((data) => data.success && setEmails(data.data ?? []));
  }, [filter]);

  const planLimit = PLAN_LIMITS[user?.plan_tier ?? "free"].emails_per_month;
  const emailsUsed = user?.emails_used_this_month ?? 0;
  const usagePercent = Math.min((emailsUsed / planLimit) * 100, 100);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Track your outreach performance</p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STAT_CARDS.map(({ key, label, icon: Icon, color }) => (
          <div key={key} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{label}</span>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <p className="mt-2 text-3xl font-bold text-white">
              {stats[key as keyof typeof stats]}
            </p>
          </div>
        ))}
      </div>

      <div className="mb-6 rounded-xl border border-border bg-card p-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Monthly Usage</span>
          <span className="text-foreground">
            {emailsUsed} / {planLimit} emails
          </span>
        </div>
        <div className="h-2 rounded-full bg-muted">
          <div
            className="h-2 rounded-full bg-accent transition-all"
            style={{ width: `${usagePercent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground capitalize">
          {user?.plan_tier ?? "free"} plan
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card">
        <div className="flex items-center gap-1 border-b border-border p-3">
          {(["all", "replied", "opened", "needs_followup"] as FilterType[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                filter === f
                  ? "bg-accent/10 text-accent"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {f === "needs_followup" ? "Needs Follow-up" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <div className="divide-y divide-border">
          {emails.length === 0 && (
            <div className="flex flex-col items-center py-12 text-muted-foreground">
              <Mail className="mb-2 h-8 w-8" />
              <p>No emails to display</p>
            </div>
          )}

          {emails.map((email) => {
            const badge = STATUS_BADGE[email.status] ?? STATUS_BADGE.sent;
            const needsFollowup = email.status === "opened" && !email.replied_at && email.open_count >= 2;

            return (
              <div key={email.id} className="flex items-center justify-between px-5 py-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">
                      {email.contact?.full_name ?? "Unknown"}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-xs ${badge.className}`}>
                      {badge.label}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-sm text-muted-foreground">
                    {email.subject}
                  </p>
                  {needsFollowup && (
                    <p className="mt-1 text-xs text-warning">
                      Opened {email.open_count} times but hasn&apos;t replied. Send a follow-up?
                    </p>
                  )}
                </div>
                <span className="ml-4 shrink-0 text-xs text-muted-foreground">
                  {email.sent_at ? formatRelativeTime(email.sent_at) : "Draft"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
