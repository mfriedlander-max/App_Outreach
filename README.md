# Cold Email AI — Personalized Outreach to Anyone

AI-powered tool that helps you send hyper-personalized cold emails to important, hard-to-reach people. Type a name or describe who you want to reach, and the product finds their email, researches them, and drafts a personalized email — all in under 30 seconds.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app works in demo mode with realistic mock data.

## Connecting Real Services

See [SETUP.md](./SETUP.md) for step-by-step instructions to connect Supabase, Google OAuth, Anthropic, Skrapp.io, and Stripe.

## Tech Stack

- **Frontend:** Next.js 16 (React 19) + Tailwind CSS v4
- **Backend:** Next.js API Routes
- **Database:** Supabase (Postgres)
- **Auth:** Google OAuth via Supabase Auth
- **AI:** Claude Haiku 4.5 (drafting) + Claude Sonnet 4.6 (discovery)
- **Email Finding:** Skrapp.io API
- **Email Sending:** Gmail API via OAuth
- **Payments:** Stripe
- **Open Tracking:** 1x1 pixel endpoint

## Project Structure

```
src/
├── app/              # Next.js pages and API routes
│   ├── (auth)/       # Login page
│   ├── (app)/        # Authenticated app pages
│   ├── (marketing)/  # Landing page
│   └── api/          # API routes
├── components/       # React components
├── lib/              # Business logic
│   ├── ai/           # Claude API integration
│   ├── integrations/ # Skrapp, Gmail, Stripe
│   ├── services/     # Core services
│   ├── mock-data/    # Demo mode data
│   └── supabase/     # Database client
├── hooks/            # Custom React hooks
└── types/            # TypeScript types
```
