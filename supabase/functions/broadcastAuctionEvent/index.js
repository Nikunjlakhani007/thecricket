// Example Supabase Edge function to broadcast auction events to Realtime subscribers
// Deploy with `supabase functions deploy broadcastAuctionEvent`

import { serve } from 'std/server';
// Use the ESM build of Supabase for Deno Edge Functions
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

serve(async (req) => {
  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const body = await req.json();
    // Accept event with auction id and payload
    const { auction_id, eventType, payload } = body;

    if (!auction_id || !eventType) return new Response('invalid', { status: 400 });

    // Example: insert into a realtime events table (Supabase will broadcast row changes)
    await supabase.from('auction_events').insert([{ auction_id, event_type: eventType, payload }]);

    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch (err) {
    return new Response(err.message || String(err), { status: 500 });
  }
});
