'use client'

import { useMemo, useState } from 'react'
import { Card, CopyField, SectionTitle } from '@/components/Primitives'

interface Preset {
  id: string
  label: string
  description: string
  params: Record<string, string>
}

/**
 * As macros abaixo são substituídas pela própria plataforma de anúncios no
 * clique. Guardar "nome|id" mantém o relatório legível mesmo quando o anúncio
 * é renomeado.
 */
const PRESETS: Preset[] = [
  {
    id: 'meta',
    label: 'Meta Ads',
    description: 'Cole em Rastreamento → Parâmetros de URL, no nível do anúncio.',
    params: {
      utm_source: 'FB',
      utm_campaign: '{{campaign.name}}|{{campaign.id}}',
      utm_medium: '{{adset.name}}|{{adset.id}}',
      utm_content: '{{ad.name}}|{{ad.id}}',
      utm_term: '{{placement}}',
    },
  },
  {
    id: 'google',
    label: 'Google Ads',
    description: 'Cole em Configurações da campanha → Sufixo do URL final.',
    params: {
      utm_source: 'GOOGLE',
      utm_campaign: '{campaignid}',
      utm_medium: '{adgroupid}',
      utm_content: '{creative}',
      utm_term: '{keyword}',
    },
  },
  {
    id: 'tiktok',
    label: 'TikTok Ads',
    description: 'Cole em Configurações do anúncio → Parâmetros de URL.',
    params: {
      utm_source: 'TIKTOK',
      utm_campaign: '__CAMPAIGN_NAME__|__CAMPAIGN_ID__',
      utm_medium: '__AID_NAME__|__AID__',
      utm_content: '__CID_NAME__|__CID__',
      utm_term: '__PLACEMENT__',
    },
  },
  {
    id: 'kwai',
    label: 'Kwai Ads',
    description: 'Cole no campo de parâmetros de rastreamento do anúncio.',
    params: {
      utm_source: 'KWAI',
      utm_campaign: '__CAMPAIGN_NAME__|__CAMPAIGN_ID__',
      utm_medium: '__UNIT_NAME__|__UNIT_ID__',
      utm_content: '__CREATIVE_NAME__|__CREATIVE_ID__',
      utm_term: '__PLACEMENT__',
    },
  },
  {
    id: 'organico',
    label: 'Orgânico / bio',
    description: 'Para links de perfil, e-mail e grupos — preencha na mão.',
    params: {
      utm_source: 'instagram',
      utm_campaign: 'bio',
      utm_medium: 'organico',
      utm_content: '',
      utm_term: '',
    },
  },
]

const FIELDS = ['utm_source', 'utm_campaign', 'utm_medium', 'utm_content', 'utm_term', 'src', 'sck'] as const

export default function UtmBuilderPage() {
  const [presetId, setPresetId] = useState('meta')
  const [url, setUrl] = useState('https://seudominio.com.br/oferta')
  const [values, setValues] = useState<Record<string, string>>({ ...PRESETS[0].params, src: '', sck: '' })

  function applyPreset(id: string) {
    const preset = PRESETS.find((item) => item.id === id)
    if (!preset) return
    setPresetId(id)
    setValues({ ...preset.params, src: values.src ?? '', sck: values.sck ?? '' })
  }

  const finalUrl = useMemo(() => {
    const query = FIELDS.filter((field) => values[field])
      .map((field) => `${field}=${values[field]}`)
      .join('&')
    if (!query) return url
    return `${url}${url.includes('?') ? '&' : '?'}${query}`
  }, [url, values])

  const preset = PRESETS.find((item) => item.id === presetId)!

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-5">
        <h1 className="text-lg font-semibold text-white">UTM Builder</h1>
        <p className="text-xs text-zinc-500">
          Gere o link com o padrão de UTMs que o painel entende — campanha, conjunto e anúncio em níveis separados.
        </p>
      </div>

      <Card className="p-5">
        <SectionTitle title="Plataforma" subtitle={preset.description} />
        <div className="mb-5 flex flex-wrap gap-2">
          {PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => applyPreset(item.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs transition ${
                presetId === item.id
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                  : 'border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="mb-4 block">
          <span className="mb-1 block text-[11px] uppercase tracking-wide text-zinc-500">URL de destino</span>
          <input
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-zinc-700"
          />
        </label>

        <div className="grid gap-3 md:grid-cols-2">
          {FIELDS.map((field) => (
            <label key={field} className="block">
              <span className="mb-1 block text-[11px] uppercase tracking-wide text-zinc-500">{field}</span>
              <input
                value={values[field] ?? ''}
                onChange={(event) => setValues({ ...values, [field]: event.target.value })}
                placeholder={field === 'src' || field === 'sck' ? 'opcional' : ''}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 font-mono text-xs text-zinc-200 outline-none focus:border-zinc-700"
              />
            </label>
          ))}
        </div>

        <div className="mt-5">
          <CopyField label="Link final" value={finalUrl} />
        </div>
      </Card>

      <Card className="mt-4 p-5">
        <SectionTitle title="Como cada parâmetro é usado" />
        <dl className="space-y-2 text-xs">
          <Row term="utm_source" description="Origem do tráfego (FB, GOOGLE, TIKTOK). Vira a coluna Origem nos relatórios." />
          <Row term="utm_campaign" description="Campanha, no formato nome|id. Nível 1 dos relatórios." />
          <Row term="utm_medium" description="Conjunto de anúncios, no formato nome|id. Nível 2." />
          <Row term="utm_content" description="Anúncio/criativo, no formato nome|id. Nível 3." />
          <Row term="utm_term" description="Posicionamento ou palavra-chave." />
          <Row term="src / sck" description="Campos livres que Hotmart, Kiwify e Monetizze devolvem no webhook — úteis para afiliados e sub-ids." />
        </dl>
      </Card>
    </div>
  )
}

function Row({ term, description }: { term: string; description: string }) {
  return (
    <div className="flex gap-3 border-b border-zinc-900 pb-2 last:border-0">
      <dt className="w-32 flex-shrink-0 font-mono text-zinc-300">{term}</dt>
      <dd className="text-zinc-500">{description}</dd>
    </div>
  )
}
