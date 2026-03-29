# Setup Guide — Get Your App Live

The app is fully built and working in demo mode. Follow these steps to connect real services:

## 1. Supabase (5 minutes)
1. Go to supabase.com and create a new project
2. Go to SQL Editor, paste the contents of `supabase/migrations/001_initial_schema.sql` and run it
3. Go to Settings > API and copy your Project URL and anon key
4. Paste into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Copy the service_role key and paste as `SUPABASE_SERVICE_ROLE_KEY`

## 2. Google OAuth + Gmail (10 minutes)
1. Go to console.cloud.google.com
2. Create a new project
3. Enable the Gmail API
4. Go to Credentials > Create OAuth 2.0 Client ID
5. Set authorized redirect URI to: `http://localhost:3000/api/auth/callback`
6. Copy Client ID and Client Secret into `.env.local`
7. Configure OAuth consent screen (external, add Gmail scopes: gmail.send, gmail.readonly)

## 3. Anthropic API (2 minutes)
1. Go to console.anthropic.com
2. Create an API key
3. Paste into `.env.local` as `ANTHROPIC_API_KEY`

## 4. Skrapp.io (2 minutes)
1. Go to skrapp.io and create a free account (100 credits/month)
2. Go to Settings > API and copy your API key
3. Paste into `.env.local` as `SKRAPP_API_KEY`

## 5. Stripe (10 minutes)
1. Go to dashboard.stripe.com
2. Get your test mode API keys (secret + publishable)
3. Create two Products:
   - "Starter" at $15/month - copy the Price ID
   - "Pro" at $49/month - copy the Price ID
4. Paste all four values into `.env.local`
5. Set up webhook endpoint pointing to: `your-domain.com/api/webhooks/stripe`
6. Add webhook secret to `.env.local` as `STRIPE_WEBHOOK_SECRET`

## 6. Deploy
1. Push to GitHub
2. Deploy on Vercel
3. Update `NEXT_PUBLIC_APP_URL` to your production URL
4. Update Google OAuth redirect URI to production URL
5. Update Stripe webhook to production URL

That's it. Your app is live.
