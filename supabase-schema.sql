-- Run this in your Supabase SQL editor

-- Predictions table
create table predictions (
  id uuid default gen_random_uuid() primary key,
  wallet_address text not null,
  question_id text not null,
  fixture_id integer not null,
  answer smallint not null check (answer in (0, 1)),
  is_correct boolean,
  match_day text,
  submitted_at timestamptz default now(),
  resolved_at timestamptz,
  unique(wallet_address, question_id)
);

create index on predictions (wallet_address);
create index on predictions (fixture_id);
create index on predictions (match_day);

-- Streaks table
create table streaks (
  wallet_address text primary key,
  current_streak integer default 0,
  best_streak integer default 0,
  total_correct integer default 0,
  total_answered integer default 0,
  last_updated timestamptz default now()
);

create index on streaks (current_streak desc);

-- RLS: server service key bypasses all policies
alter table predictions enable row level security;
alter table streaks enable row level security;

-- Allow reads on streaks for leaderboard (public)
create policy "public read streaks"
  on streaks for select
  using (true);

-- Allow reads on own predictions
create policy "read own predictions"
  on predictions for select
  using (wallet_address = current_setting('app.wallet_address', true));
