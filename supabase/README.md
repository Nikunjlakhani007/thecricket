Supabase schema and migrations
=================================

This folder contains SQL migrations compatible with the Supabase CLI. Run migrations locally with the Supabase CLI:

1. Install supabase: `npm i -g supabase` or use `npx supabase`
2. Ensure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set in your environment
3. Run migrations:
   - `npx supabase migration new create_players_teams_bids` to create a new migration
   - `npx supabase migration run` to run pending migrations

Alternatively, use `npx supabase db push` to push you local schema to your project.

This repository includes a baseline migration file `20251116_create_players_teams_bids.sql`.
