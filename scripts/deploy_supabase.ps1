param(
  [string]$SupabaseUrl = $env:SUPABASE_URL,
  [string]$ServiceRoleKey = $env:SUPABASE_SERVICE_ROLE_KEY
)

if (-not $SupabaseUrl -or -not $ServiceRoleKey) {
  Write-Error "Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables"
  exit 1
}

Write-Host "Running supabase migrations..."
npx supabase migration run

Write-Host "Seeding data..."
npx supabase db seed run -ErrorAction SilentlyContinue; if ($LASTEXITCODE -ne 0) { npm run supabase:seed }

Write-Host "Generating types..."
npx supabase gen types typescript --schema public > src/types/supabase.ts

Write-Host "Deploying edge function broadcastAuctionEvent..."
npx supabase functions deploy broadcastAuctionEvent

Write-Host "Done"
