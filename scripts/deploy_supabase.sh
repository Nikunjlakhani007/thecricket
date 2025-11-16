#!/usr/bin/env bash
set -euo pipefail

# deploy_supabase.sh
# Usage:
#   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... ./scripts/deploy_supabase.sh

if [ -z "${SUPABASE_URL:-}" ] || [ -z "${SUPABASE_SERVICE_ROLE_KEY:-}" ]; then
  echo "Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables." >&2
  exit 1
fi

echo "Running supabase migrations..."
npx supabase migration run

echo "Seeding data..."
npx supabase db seed run || npm run supabase:seed || true

echo "Generating types..."
npx supabase gen types typescript --schema public > src/types/supabase.ts

echo "Deploying edge function broadcastAuctionEvent..."
npx supabase functions deploy broadcastAuctionEvent

echo "Done"
