// Minimal server helper using Supabase service-role key. Do NOT commit service-role key into repository.
// This server file is for development or secure backend usage where service role is required.
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error(
    'Supabase server environment variables not set. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY',
  );
}

const supabaseAdmin = createClient(SUPABASE_URL || '', SUPABASE_SERVICE_ROLE_KEY || '');

module.exports = {
  supabaseAdmin,
};

// Example quick helper to list tables — run node server/supabaseServer.js
if (require.main === module) {
  (async () => {
    try {
      const { data, error } = await supabaseAdmin.from('players').select('*').limit(10);
      if (error) throw error;
      console.log('Players sample:', data);
    } catch (err) {
      console.error('Error querying Supabase:', err.message || err);
    }
  })();
}
