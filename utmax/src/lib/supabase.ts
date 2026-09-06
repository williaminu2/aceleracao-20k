import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let cached: SupabaseClient | null = null

export function supabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  return Boolean(url && key && url.startsWith('http'))
}

/**
 * Cliente do navegador. Retorna null quando o Supabase não está configurado —
 * nesse caso o app roda em modo demonstração, sem login e sem gravação.
 */
export function supabaseBrowser(): SupabaseClient | null {
  if (!supabaseConfigured()) return null
  if (!cached) {
    cached = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
    )
  }
  return cached
}
