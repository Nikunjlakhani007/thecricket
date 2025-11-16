-- Migration: create players, teams, auctions, bids tables
-- Created: 2025-11-16
-- Notes: Add/update schema to reflect app data model. Run with 'supabase migration run'.

-- Enable uuid generator
create extension if not exists "pgcrypto";

-- Players table
create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  photo text,
  category text,
  base_price integer not null default 0,
  current_price integer not null default 0,
  status text not null default 'Available',
  team_id uuid references public.teams(id) on delete set null,
  nationality text,
  age integer,
  stats jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Teams table
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  budget integer not null default 0,
  players jsonb default '[]'::jsonb,
  total_spent integer not null default 0,
  remaining_slots integer not null default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Bids table
create table if not exists public.bids (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete cascade,
  team_id uuid references public.teams(id) on delete set null,
  amount integer not null,
  bidder text,
  metadata jsonb,
  created_at timestamptz default now()
);

-- Auctions table (optional)
create table if not exists public.auctions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete cascade,
  started_at timestamptz,
  ended_at timestamptz,
  winner_team_id uuid references public.teams(id),
  final_price integer,
  status text default 'pending',
  created_at timestamptz default now()
);

-- Basic indexes
create index if not exists players_name_idx on public.players (name);
create index if not exists players_team_idx on public.players (team_id);
create index if not exists bids_player_idx on public.bids (player_id);
