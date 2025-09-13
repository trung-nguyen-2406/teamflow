import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('MISSING VITE_SUPABASE_* env vars', { supabaseUrl, supabaseAnonKey });
}

export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '', {
  global: {
    headers: {
      apikey: supabaseAnonKey ?? '',
      Authorization: `Bearer ${supabaseAnonKey ?? ''}`,
    },
  },
  auth: {
    persistSession: false,
  },
});

;(window as any).__SUPABASE_DEBUG = { url: supabaseUrl, hasKey: !!supabaseAnonKey, supabase };

console.log('Supabase client created (debug):', {
  url: supabaseUrl,
  hasKey: !!supabaseAnonKey,
  restHeaders: (supabase as any).rest?.headers, 
});
