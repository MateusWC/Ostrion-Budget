import { createClient } from '@supabase/supabase-js';

// Supabase client para uso no cliente (browser)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Supabase client com service role para uso em Server Components e API Routes
// ATENÇÃO: Nunca use este client no lado do cliente!
// Esta variável só está disponível no servidor (sem NEXT_PUBLIC_)
export const supabaseAdmin = process.env.SUPABASE_SERVICE_ROLE_KEY
  ? createClient(
      supabaseUrl,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )
  : null;
