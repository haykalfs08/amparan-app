import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').replace('/rest/v1/', '');
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Buat client asli jika environment variable ada, jika tidak buat mock yang mengembalikan error.
const createMockClient = () => {
  const err = () => { throw new Error("VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY belum diatur di Environment Variables (Vercel/Local).") };
  return {
    auth: {
      signInWithPassword: err,
      signOut: async () => ({ error: null })
    },
    from: () => ({
      select: () => ({ order: () => ({ limit: err }), eq: err, limit: err }),
      insert: err,
      update: err,
      delete: err,
    })
  } as any;
};

export const supabase = supabaseUrl && supabaseKey 
  ? createClient(supabaseUrl, supabaseKey)
  : createMockClient();

