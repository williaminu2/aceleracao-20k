'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  BarChart3,
  LayoutDashboard,
  Link2,
  Megaphone,
  Menu,
  Package,
  Plug,
  Settings,
  ShoppingCart,
  LogOut,
  type LucideIcon,
} from 'lucide-react'
import { BRAND, PANEL_NAV } from '@/lib/brand'
import { FiltersProvider } from '@/components/FiltersContext'
import { supabaseBrowser, supabaseConfigured } from '@/lib/supabase'

const ICONS: Record<string, LucideIcon> = {
  LayoutDashboard,
  BarChart3,
  ShoppingCart,
  Package,
  Megaphone,
  Plug,
  Link2,
  Settings,
}

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [email, setEmail] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    // Sem Supabase configurado o painel abre em modo demonstração, sem login.
    const supabase = supabaseBrowser()
    if (!supabase) return

    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.replace('/login')
        return
      }
      setEmail(data.user.email ?? null)
    })
  }, [router])

  async function signOut() {
    await supabaseBrowser()?.auth.signOut()
    router.replace('/login')
  }

  return (
    <FiltersProvider>
      <div className="flex min-h-screen bg-zinc-950 text-zinc-100">
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-zinc-900 bg-zinc-950 transition-transform lg:static lg:translate-x-0 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center gap-2 border-b border-zinc-900 px-5 py-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-sm font-bold text-black">
              U
            </span>
            <div>
              <p className="text-sm font-semibold text-white">{BRAND.name}</p>
              <p className="text-[10px] text-zinc-500">Rastreamento de vendas</p>
            </div>
          </div>

          <nav className="flex-1 space-y-0.5 p-3">
            {PANEL_NAV.map((item) => {
              const Icon = ICONS[item.icon]
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                    active ? 'bg-emerald-500/10 text-emerald-400' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="border-t border-zinc-900 p-3">
            <p className="truncate px-3 pb-2 text-[11px] text-zinc-600">
              {email ?? (supabaseConfigured() ? 'Carregando…' : 'Modo demonstração')}
            </p>
            {email ? (
              <button
                type="button"
                onClick={signOut}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-zinc-500 transition hover:bg-zinc-900 hover:text-zinc-300"
              >
                <LogOut size={13} />
                Sair
              </button>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-zinc-500 transition hover:bg-zinc-900 hover:text-zinc-300"
              >
                <LogOut size={13} />
                Entrar
              </Link>
            )}
          </div>
        </aside>

        {open && (
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 border-b border-zinc-900 px-4 py-3 text-sm text-zinc-400 lg:hidden"
          >
            <Menu size={16} />
            Menu
          </button>
          <main className="flex-1 px-4 py-6 lg:px-8">{children}</main>
        </div>
      </div>
    </FiltersProvider>
  )
}
