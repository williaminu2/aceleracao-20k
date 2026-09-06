'use client'

import { useApi } from '@/components/useReport'
import { Card, CopyField, DemoBanner, SectionTitle, Skeleton } from '@/components/Primitives'
import { METRIC_CATALOG } from '@/lib/metrics'
import type { SettingsResponse } from '@/lib/api-types'

const GROUP_LABEL: Record<string, string> = {
  receita: 'Receita',
  custo: 'Custo e lucro',
  volume: 'Volume',
  eficiencia: 'Eficiência',
  trafego: 'Tráfego',
  pagamento: 'Meios de pagamento',
}

export default function ConfiguracoesPage() {
  const { data, loading } = useApi<SettingsResponse>('/api/settings')

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-5">
        <h1 className="text-lg font-semibold text-white">Configurações</h1>
        <p className="text-xs text-zinc-500">Conta, status da instalação e glossário das métricas.</p>
      </div>

      <DemoBanner show={Boolean(data?.demo)} />

      {loading && !data ? (
        <Skeleton className="h-40" />
      ) : (
        data && (
          <Card className="mb-4 p-5">
            <SectionTitle title="Conta" />
            <div className="space-y-3">
              <CopyField label="Nome da operação" value={data.account.name} />
              <CopyField label="Pixel ID" value={data.account.pixelId} />
              <div className="flex items-center justify-between rounded-lg border border-zinc-800 px-3 py-2 text-xs">
                <span className="text-zinc-400">Persistência no banco</span>
                <span className={data.persistence ? 'text-emerald-400' : 'text-amber-400'}>
                  {data.persistence ? 'Ativa (Supabase configurado)' : 'Desativada (modo demonstração)'}
                </span>
              </div>
            </div>

            {!data.persistence && (
              <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-[11px] leading-relaxed text-zinc-400">
                <p className="mb-2 font-medium text-zinc-300">Para gravar dados reais:</p>
                <ol className="list-inside list-decimal space-y-1">
                  <li>
                    Rode <code className="text-zinc-300">supabase/schema.sql</code> no SQL Editor do seu projeto Supabase.
                  </li>
                  <li>
                    Preencha <code className="text-zinc-300">NEXT_PUBLIC_SUPABASE_URL</code>,{' '}
                    <code className="text-zinc-300">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> e{' '}
                    <code className="text-zinc-300">SUPABASE_SERVICE_ROLE_KEY</code> no <code>.env.local</code>.
                  </li>
                  <li>Reinicie o servidor e entre com um usuário do Supabase Auth.</li>
                </ol>
              </div>
            )}
          </Card>
        )
      )}

      <Card className="p-5">
        <SectionTitle title="Glossário de métricas" subtitle="Como cada número do painel é calculado." />
        {Object.entries(GROUP_LABEL).map(([group, label]) => (
          <div key={group} className="mb-5 last:mb-0">
            <p className="mb-2 text-[11px] uppercase tracking-wide text-zinc-500">{label}</p>
            <div className="space-y-2">
              {METRIC_CATALOG.filter((metric) => metric.group === group).map((metric) => (
                <div key={metric.key} className="flex gap-3 border-b border-zinc-900 pb-2 text-xs last:border-0">
                  <p className="w-44 flex-shrink-0 text-zinc-300">{metric.label}</p>
                  <p className="text-zinc-500">{metric.help}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Card>
    </div>
  )
}
