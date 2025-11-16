-- Enable Row Level Security and add basic policies for players, teams, and bids
-- NOTE: Adapt policies to your authentication model. These are minimal examples.

-- Turn on RLS
alter table public.players enable row level security;
alter table public.teams enable row level security;
alter table public.bids enable row level security;

-- Public selects: allow read for everyone (authenticated or not) on players and teams
create policy "allow_select_on_players" on public.players using (true);
create policy "allow_select_on_teams" on public.teams using (true);

-- Bids: allow inserts from authenticated users (supabase auth: auth.uid() available) or service role
-- For the client (authenticated): allow insert if auth.uid() IS NOT NULL
create policy "allow_insert_bids_authenticated" on public.bids for insert
  with check (auth.uid() IS NOT NULL);

-- Admin policy: allow full access for service role (service role bypasses RLS)

-- Allow update/delete for bids only by the team that created them (if you store team_id)
create policy "allow_modify_bids_by_team" on public.bids for update, delete
  using (team_id::text = auth.uid()::text);

-- Example: prevent anonymous writes to players table (admin only). This denies insert for anon.
create policy "deny_anonymous_insert_players" on public.players for insert
  with check (auth.uid() IS NOT NULL);

-- Players ownership
alter table public.players add column if not exists created_by text;
alter table public.players add column if not exists updated_by text;
create policy "players_owner_modify" on public.players for update, delete
  using (created_by = auth.uid());
create policy "players_owner_insert" on public.players for insert
  with check (auth.uid() = created_by);

-- Teams: only owner can modify (teams.created_by)
alter table public.teams add column if not exists created_by text;
create policy "teams_owner_modify" on public.teams for update, delete
  using (created_by = auth.uid());
create policy "teams_owner_insert" on public.teams for insert
  with check (auth.uid() = created_by);

-- Bids: allow insert if the user is authenticated and team_id belongs to user's teams
create function if not exists public.is_user_team(team uuid) returns boolean language sql stable as $$
select exists(select 1 from public.teams where id = team and created_by = auth.uid());
$$;

create policy "bids_team_owner_insert" on public.bids for insert
  with check (auth.uid() IS NOT NULL and public.is_user_team(team_id));

-- Auctions: authenticated users can select; only service role can insert/modify
create policy "allow_select_on_auctions" on public.auctions using (true);
create policy "restrict_insert_update_auctions" on public.auctions for all
  using (auth.role() = 'service_role');

