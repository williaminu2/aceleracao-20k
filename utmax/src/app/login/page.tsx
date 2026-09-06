'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { BRAND } from '@/lib/brand'
import { supabaseBrowser, supabaseConfigured } from '@/lib/supabase'

export default function LoginPage() {
  const router = useRouter()
  const configured = supabaseConfigured()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const supabase = supabaseBrowser()
    if (!supabase) return

    setLoading(true)
    setMessage(null)

    const { error } =
      mode === 'login'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password })

    setLoading(false)

    if (error) {
      setMessage(error.message)
      return
    }

    if (mode === 'signup') {
      setMessage('Conta criada. Confirme o e-mail, se a confirmação estiver ativada, e entre.')
      setMode('login')
      return
    }

    router.replace(BRAND.panelPath)
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-sm font-bold text-black">
            U
          </span>
          <div>
            <p className="text-sm font-semibold text-white">{BRAND.name}</p>
            <p className="text-[11px] text-zinc-500">{BRAND.tagline}</p>
          </div>
        </div>

        {configured ? (
          <form onSubmit={submit} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
            <h1 className="mb-4 text-sm font-semibold text-white">
              {mode === 'login' ? 'Entrar na sua conta' : 'Criar conta'}
            </h1>

            <label className="mb-3 block">
              <span className="mb-1 block text-[11px] text-zinc-500">E-mail</span>
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-zinc-700"
              />
            </label>

            <label className="mb-4 block">
              <span className="mb-1 block text-[11px] text-zinc-500">Senha</span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-zinc-700"
              />
            </label>

            {message && <p className="mb-3 text-xs text-amber-400">{message}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {loading ? 'Aguarde…' : mode === 'login' ? 'Entrar' : 'Criar conta'}
            </button>

            <button
              type="button"
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="mt-3 w-full text-center text-xs text-zinc-500 hover:text-zinc-300"
            >
              {mode === 'login' ? 'Não tem conta? Criar agora' : 'Já tenho conta'}
            </button>
          </form>
        ) : (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
            <h1 className="mb-2 text-sm font-semibold text-white">Modo demonstração</h1>
            <p className="mb-4 text-xs text-zinc-500">
              O Supabase ainda não foi configurado, então o painel abre direto com um conjunto de dados de exemplo.
            </p>
            <Link
              href={BRAND.panelPath}
              className="block rounded-lg bg-emerald-500 px-3 py-2 text-center text-sm font-semibold text-black transition hover:bg-emerald-400"
            >
              Abrir o painel
            </Link>
          </div>
        )}

        <Link href="/" className="mt-4 block text-center text-xs text-zinc-600 hover:text-zinc-400">
          Voltar ao site
        </Link>
      </div>
    </div>
  )
}
