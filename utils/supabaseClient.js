// Supabase client helper
import { createClient } from '@supabase/supabase-js';

// Use environment variables for Supabase config.
// In the Expo/React Native app, use EAS secrets or other secure config rather than hardcoding keys.
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
	// Provide a more helpful runtime message instead of defaulting to an existing public URL.
	// In development, copy `.env.example` to `.env` and fill values or use `supabase` CLI to get anon key.
	console.warn(
		'Supabase environment variables are not defined. Please set SUPABASE_URL and SUPABASE_ANON_KEY in your environment or use .env files (see .env.example).',
	);
}

export const supabase = createClient(SUPABASE_URL || '', SUPABASE_ANON_KEY || '');

export default supabase;