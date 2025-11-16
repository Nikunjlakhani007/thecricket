Supabase local setup and integration notes
=========================================

This document explains how to set up a local Supabase backend for development and how this project integrates with Supabase.

1) Install Supabase CLI and start a local instance
   - Install: `npm install -g supabase`
   - Initialize a local project (creates `supabase/` folder that contains migrations / schema):
       npx supabase init
      - Start local stack (Postgres + Realtime + Storage):
         npx supabase start
      - Push schema to the local project (optional):
         npx supabase db push

2) Create a Supabase project (cloud) and get URLs and keys
   - Use the dashboard or `supabase projects create` to create a cloud instance.
   - Copy the `SUPABASE_URL` and `SUPABASE_ANON_KEY` to your `.env` or to EAS/CI secrets.
   - For backend operations that require higher privileges (migrations, admin tasks), create a service role key and store it in `SUPABASE_SERVICE_ROLE_KEY`.

3) Environment variables
   - Copy `.env.example` to `.env` at the repo root and add `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Never put the service role key in the client or commit it.
   - Add `SUPABASE_SERVICE_ROLE_KEY` to GitHub secrets if you plan to run migrations (`Supabase Migrations` workflow uses this secret).
      - Add `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SNYK_TOKEN`, `SENTRY_DSN`, `DD_SERVICE_NAME` as GitHub repository secrets.

4) Local server (for admin work)
   - Use `server/supabaseServer.js` which expects `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_URL` in the environment. It can run in CI or a secure backend.
   - Use `npm run supabase:migrate` or the GitHub action `Supabase Migrations` to apply repo migrations to your Supabase instance.

5) Secure key practices
   - Never commit anon keys (for demo it's ok), but never commit service role keys.
   - Use GitHub Secrets + EAS secrets for deployments.
   - Add secret scanning to pre-commit hooks for safety.
      - The repo contains a `Gitleaks` GitHub Action (`.github/workflows/secret-scan.yml`) that runs on push and pull requests.
      - For local pre-commit scanning, install `gitleaks` or run `npx -y gitleaks detect --source .` before commits; the pre-commit hook attempts an auto-detect.

   4) Automated broadcasting and Edge Function

      - We added an example Supabase Edge function `supabase/functions/broadcastAuctionEvent` which you can deploy from the Supabase CLI.
      - When enabled by setting `SUPABASE_FUNCTIONS_ENABLED=true`, the server `POST /api/auctions/start` will invoke the edge function and insert a row into `auction_events` — Supabase realtime subscribers will receive the event on new rows.

   5) Observability

      - Sentry is added for server-side error reporting. Add `SENTRY_DSN` to your GitHub Secrets and EAS secrets if you want to capture server errors.
      - Datadog `dd-trace` is also optional; set `DD_SERVICE_NAME` for the Datadog tracer to initialize.


6) Run migrations, seed & generate types

   - Run migrations locally: `npx supabase migration run` or `npm run supabase:migrate`
      - Run the manual GitHub workflow to migrate: `gh workflow run "Supabase Migrations" --repo <owner>/<repo>` (or use Actions UI). Ensure the secrets above are present.
   - Seed sample data: `npm run supabase:seed` (requires `SUPABASE_SERVICE_ROLE_KEY`)
   - Generate TypeScript types: `npm run supabase:gen-types` (creates `src/types/supabase.ts`)
