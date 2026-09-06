'use client'

import { supabaseBrowser } from './supabase'

/**
 * O painel roda no cliente e as rotas de API resolvem a conta pelo access token
 * do Supabase. Sem sessão (ou sem Supabase configurado) a API responde com os
 * dados de demonstração.
 */
async function authHeaders(): Promise<Record<string, string>> {
  const supabase = supabaseBrowser()
  if (!supabase) return {}
  try {
    const { data } = await supabase.auth.getSession()
    const token = data.session?.access_token
    return token ? { Authorization: `Bearer ${token}` } : {}
  } catch {
    return {}
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(path, { headers: await authHeaders(), cache: 'no-store' })
  if (!response.ok) throw new Error(`Falha ao carregar ${path} (${response.status})`)
  return response.json() as Promise<T>
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { ...(await authHeaders()), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error((data as { message?: string }).message ?? `Falha na requisição (${response.status})`)
  return data as T
}
