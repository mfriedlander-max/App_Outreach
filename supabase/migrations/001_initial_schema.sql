-- Cold Email AI - Initial Schema
-- Run this in Supabase SQL Editor after creating your project

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text,
  profile_bio text,
  profile_achievements jsonb default '[]',
  outreach_goals jsonb default '[]',
  schools jsonb default '[]',
  locations jsonb default '[]',
  companies jsonb default '[]',
  interests jsonb default '[]',
  gmail_oauth_token text,
  plan_tier text default 'free' check (plan_tier in ('free', 'starter', 'pro')),
  emails_used_this_month int default 0,
  stripe_customer_id text,
  created_at timestamp with time zone default now()
);

create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  company text,
  title text,
  email_address text,
  email_source text check (email_source in ('skrapp', 'hunter_fallback', 'scraped', 'manual')),
  email_verified boolean default false,
  research_cache jsonb default '{}',
  research_updated_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

create table if not exists emails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  contact_id uuid references contacts(id),
  subject text,
  body text,
  status text default 'draft' check (status in ('draft', 'sent', 'opened', 'replied', 'bounced')),
  sent_at timestamp with time zone,
  opened_at timestamp with time zone,
  open_count int default 0,
  replied_at timestamp with time zone,
  gmail_message_id text,
  created_at timestamp with time zone default now()
);

create index if not exists idx_emails_user_id on emails(user_id);
create index if not exists idx_emails_contact_id on emails(contact_id);
create index if not exists idx_emails_status on emails(status);
create index if not exists idx_contacts_full_name on contacts(full_name);
create index if not exists idx_contacts_email_address on contacts(email_address);
create index if not exists idx_users_email on users(email);
create index if not exists idx_users_stripe_customer_id on users(stripe_customer_id);

alter table users enable row level security;
alter table contacts enable row level security;
alter table emails enable row level security;

create policy "Users can read own profile"
  on users for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on users for update
  using (auth.uid() = id);

create policy "Anyone can read contacts"
  on contacts for select
  to authenticated
  using (true);

create policy "Authenticated users can insert contacts"
  on contacts for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update contacts"
  on contacts for update
  to authenticated
  using (true);

create policy "Users can read own emails"
  on emails for select
  using (auth.uid() = user_id);

create policy "Users can insert own emails"
  on emails for insert
  with check (auth.uid() = user_id);

create policy "Users can update own emails"
  on emails for update
  using (auth.uid() = user_id);

create policy "Users can delete own emails"
  on emails for delete
  using (auth.uid() = user_id);
