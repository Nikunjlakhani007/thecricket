-- Add trigger to update updated_at timestamp automatically
create function if not exists public.update_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger update_players_updated_at
  before update on public.players
  for each row
  execute procedure public.update_updated_at();

create trigger update_teams_updated_at
  before update on public.teams
  for each row
  execute procedure public.update_updated_at();

create trigger update_auctions_updated_at
  before update on public.auctions
  for each row
  execute procedure public.update_updated_at();
