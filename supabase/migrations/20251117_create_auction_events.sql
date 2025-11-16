-- Auction events table used by edge functions to broadcast events to subscribers
create table if not exists public.auction_events (
  id uuid primary key default gen_random_uuid(),
  auction_id uuid references public.auctions(id),
  event_type text,
  payload jsonb,
  created_at timestamptz default now()
);
