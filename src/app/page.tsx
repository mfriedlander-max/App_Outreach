import Link from "next/link";
import { ArrowRight, Mail, Search, Zap, Shield, Check } from "lucide-react";
import { PLAN_LIMITS } from "@/lib/constants";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-xl font-bold text-white">ColdReach</span>
          <Link
            href="/login"
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-all hover:bg-accent/90"
          >
            Try it free
          </Link>
        </div>
      </nav>

      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground">
          <Zap className="h-3.5 w-3.5 text-accent" />
          AI-powered cold outreach that actually gets replies
        </div>

        <h1 className="text-5xl font-bold leading-tight tracking-tight text-white md:text-6xl">
          Reach anyone.
          <br />
          <span className="text-accent">Get replies.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          You don&apos;t need to know how to write networking emails. You don&apos;t need to know how to talk to CEOs and billionaires. Type a name, and our AI writes the perfect email — personalized, researched, and ready to send.
        </p>

        <div className="mt-10 flex items-center justify-center gap-4">
          <Link
            href="/login"
            className="flex items-center gap-2 rounded-xl bg-accent px-8 py-4 text-lg font-semibold text-accent-foreground transition-all hover:bg-accent/90 active:scale-[0.98]"
          >
            Try it free
            <ArrowRight className="h-5 w-5" />
          </Link>
          <span className="text-sm text-muted-foreground">
            No credit card required
          </span>
        </div>
      </section>

      <section className="border-t border-border bg-card/50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-12 text-center text-3xl font-bold text-white">
            How it works
          </h2>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Search,
                title: "1. Tell us who",
                description:
                  "Type a name or describe who you want to reach — 'edtech investors' or 'AI startup founders.' We find them.",
              },
              {
                icon: Mail,
                title: "2. We research & write",
                description:
                  "Our AI researches each person deeply and writes a hyper-personalized email referencing their recent work.",
              },
              {
                icon: Zap,
                title: "3. Send in one click",
                description:
                  "Review, edit if you want, and send directly from your Gmail. It looks like you typed it yourself.",
              },
            ].map(({ icon: Icon, title, description }) => (
              <div key={title} className="rounded-xl border border-border bg-card p-6">
                <div className="mb-4 inline-flex rounded-lg bg-accent/10 p-3">
                  <Icon className="h-6 w-6 text-accent" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-white">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="mb-4 text-center text-3xl font-bold text-white">
            The founder&apos;s playbook, built into software
          </h2>
          <p className="mx-auto mb-12 max-w-2xl text-center text-muted-foreground">
            Built by a 19-year-old who&apos;s gotten meetings with CEOs, investors, and executives through cold email. This isn&apos;t generic AI — it&apos;s the exact approach that works, encoded into every draft.
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { icon: Shield, text: "Every email references something specific and recent about the recipient" },
              { icon: Shield, text: "Warm connections detected automatically — shared schools, cities, companies" },
              { icon: Shield, text: "Natural language, not corporate speak. Sounds like you, not a robot." },
              { icon: Shield, text: "Sent from your own Gmail — no 'sent via' footer, no weird formatting" },
            ].map(({ text }) => (
              <div key={text} className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                <span className="text-sm text-foreground">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-card/50 py-20" id="pricing">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="mb-4 text-center text-3xl font-bold text-white">
            Simple pricing
          </h2>
          <p className="mb-12 text-center text-muted-foreground">
            Start free. Upgrade when you&apos;re hooked.
          </p>

          <div className="grid gap-6 md:grid-cols-3">
            {(["free", "starter", "pro"] as const).map((tier) => {
              const plan = PLAN_LIMITS[tier];
              return (
                <div
                  key={tier}
                  className={`rounded-xl border p-6 ${
                    tier === "starter" ? "border-accent bg-accent/5" : "border-border bg-card"
                  }`}
                >
                  {tier === "starter" && (
                    <span className="mb-4 inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                      Most Popular
                    </span>
                  )}
                  <h3 className="text-xl font-bold text-white">{plan.label}</h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-white">${plan.price}</span>
                    {plan.price > 0 && <span className="text-muted-foreground">/mo</span>}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {plan.emails_per_month} emails/month
                  </p>
                  <Link
                    href="/login"
                    className={`mt-6 block w-full rounded-lg px-4 py-3 text-center text-sm font-medium transition-all ${
                      tier === "starter"
                        ? "bg-accent text-accent-foreground hover:bg-accent/90"
                        : "border border-border text-foreground hover:bg-muted"
                    }`}
                  >
                    {tier === "free" ? "Start free" : `Get ${plan.label}`}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6">
          <span className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} ColdReach. All rights reserved.
          </span>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="/login" className="hover:text-foreground transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
