import { createClient } from '@supabase/supabase-js';

// Expo inlines EXPO_PUBLIC_* variables into the app bundle at build time.
// They are NOT secrets: only the project URL and the publishable key belong here.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

export const SUPABASE_CONFIG_ERROR =
  'Supabase is not configured. Copy .env.example to .env, fill in EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY, then restart with "npx expo start -c".';

// null when configuration is missing, so screens can show a readable error
// instead of crashing or silently falling back to local data.
export const supabase =
  url && key
    ? createClient(url, key, {
        // CampusStore has no sign-in yet, so there is no session to store or refresh.
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;
