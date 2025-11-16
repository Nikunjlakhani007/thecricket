Broadcast Auction Event — Supabase Edge Function
==================================================

This function is designed for the Supabase Edge Functions runtime (Deno). It writes a row into `auction_events` which can be broadcast via the Supabase Realtime engine.

File: `supabase/functions/broadcastAuctionEvent/index.js`

What it does:
- Accepts a JSON body with `auction_id`, `eventType`, and `payload`.
- Inserts a row into the `public.auction_events` table.
- Realtime subscribers will receive notifications for the insert event.

Dependencies: The function uses the Supabase ESM client via CDN so it can run inside the Deno runtime.

How to deploy:
1. Authenticate with Supabase CLI:
   ```pwsh
   npx supabase login
   ```
2. Navigate to the repo root and deploy the function:
   ```pwsh
   npx supabase functions deploy broadcastAuctionEvent
   ```
3. Confirm the function is available through the Functions tab or by calling it:
   ```pwsh
   curl -X POST "https://<PROJECT_REF>.functions.supabase.co/broadcastAuctionEvent" \
     -H "Content-Type: application/json" \
     -d '{"auction_id":"<auction-uuid>", "eventType":"auction_started", "payload": { "player_id": "..."}}'
   ```

Security:
- Edge functions do not automatically run as service-role — if you need full privileges in the function, set `SUPABASE_SERVICE_ROLE_KEY` as an environment variable in the Supabase Functions console.
- Prefer to call this function from the secure server (`server/index.js`) using `supabaseAdmin.functions.invoke` if it requires service access.

Realtime subscription example (client):
- Use the client in `utils/supabaseClient.js` and then subscribe to the `auction_events` table.

```js
// React Native client example
const channel = supabase.channel('public:auction_events')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'auction_events' }, (payload) => {
    console.log('auction event:', payload);
  })
  .subscribe();
```

Notes:
- Ensure `auction_events` is in your Supabase schema (see `supabase/migrations/20251117_create_auction_events.sql`).
- When protected by RLS, Edge Functions using a Service Role key will bypass RLS. If using anon keys, you must add RLS policies to allow the insert.

*** End of file
