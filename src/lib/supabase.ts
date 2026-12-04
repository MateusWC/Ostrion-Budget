import { createBrowserClient } from '@supabase/ssr';

// Supabase client para uso no cliente (browser)
// Usa createBrowserClient do @supabase/ssr para armazenar a sessao em cookies
// (necessario para o middleware SSR reconhecer a sessao)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);

