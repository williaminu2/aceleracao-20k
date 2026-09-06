import Link from 'next/link'
import {
  ArrowRight,
  BarChart3,
  Check,
  Cable,
  Gauge,
  LineChart,
  Link2,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react'
import { BRAND } from '@/lib/brand'
import { PLATFORMS } from '@/lib/platforms'

const FEATURES = [
  {
    icon: Gauge,
    title: 'Dashboard em tempo real',
    text: 'Faturamento, investimento, lucro, ROAS, CPA e ticket médio na mesma tela — e você escolhe quais cards aparecem.',
  },
  {
    icon: BarChart3,
    title: 'Relatório por campanha, conjunto e anúncio',
    text: 'Cada venda volta com as UTMs do clique. Você vê qual criativo deu lucro e qual só consumiu verba.',
  },
  {
    icon: Cable,
    title: 'Integração com os checkouts',
    text: 'Webhook pronto para Kiwify, Hotmart, Eduzz, Monetizze, Braip, PerfectPay, Ticto, CartPanda e mais.',
  },
  {
    icon: Link2,
    title: 'UTM Builder com macros',
    text: 'Gera o link já com as macros do Meta, Google, TikTok e Kwai no padrão nome|id, sem erro de digitação.',
  },
  {
    icon: Wallet,
    title: 'Investimento cruzado com a receita',
    text: 'Importe o gasto das contas de anúncio e veja lucro por campanha, não só faturamento.',
  },
  {
    icon: ShieldCheck,
    title: 'Pix, boleto e reembolso no lugar certo',
    text: 'Pix gerado x pago, taxa de aprovação no cartão, reembolso e chargeback separados do faturamento.',
  },
]

const STEPS = [
  {
    title: 'Instale o script',
    text: 'Uma linha antes do </head> na página de vendas. Ele guarda as UTMs e os click ids e leva tudo até o checkout.',
  },
  {
    title: 'Conecte o checkout',
    text: 'Cole a URL do webhook na sua plataforma. Cada venda chega com status, valor, taxa e origem.',
  },
  {
    title: 'Lance o investimento',
    text: 'Importe o gasto de anúncios por dia e campanha. A partir daí o painel calcula ROAS, CPA e lucro sozinho.',
  },
]

const PLANS = [
  {
    name: 'Início',
    price: 'R$ 0',
    period: '/mês',
    description: 'Para validar a operação com o primeiro produto.',
    features: ['Até 1.000 vendas rastreadas/mês', '1 checkout integrado', 'Dashboard e relatórios completos', 'UTM Builder'],
    cta: 'Começar agora',
    highlight: false,
  },
  {
    name: 'Escala',
    price: 'R$ 97',
    period: '/mês',
    description: 'Para quem roda tráfego pago todos os dias.',
    features: [
      'Vendas rastreadas ilimitadas',
      'Todos os checkouts integrados',
      'Contas de anúncio e custo por campanha',
      'API de vendas e webhooks próprios',
      'Exportação em CSV',
    ],
    cta: 'Assinar',
    highlight: true,
  },
  {
    name: 'Agência',
    price: 'R$ 297',
    period: '/mês',
    description: 'Para gerenciar várias operações ao mesmo tempo.',
    features: ['Tudo do Escala', 'Múltiplas operações', 'Usuários convidados', 'Suporte prioritário'],
    cta: 'Falar com o time',
    highlight: false,
  },
]

const FAQ = [
  {
    q: 'Preciso trocar meu checkout?',
    a: 'Não. O rastreamento funciona por webhook: você mantém a plataforma que já usa e só cola a URL gerada no painel.',
  },
  {
    q: 'E se o cliente comprar dias depois de clicar no anúncio?',
    a: 'O script guarda a atribuição por 90 dias no navegador e injeta os parâmetros no link do checkout quando a compra acontece.',
  },
  {
    q: 'O ROAS considera reembolso e chargeback?',
    a: 'O ROAS usa o faturamento líquido do período. Reembolsos e chargebacks aparecem separados e são descontados do lucro.',
  },
  {
    q: 'Dá para usar com checkout próprio?',
    a: 'Sim. Existe uma API de vendas com token: você envia o pedido em JSON e ele entra no painel como qualquer outra venda.',
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="sticky top-0 z-40 border-b border-zinc-900/80 bg-zinc-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-sm font-bold text-black">
              U
            </span>
            <span className="text-sm font-semibold text-white">{BRAND.name}</span>
          </div>
          <nav className="hidden items-center gap-6 text-xs text-zinc-400 md:flex">
            <a href="#recursos" className="hover:text-zinc-200">Recursos</a>
            <a href="#como-funciona" className="hover:text-zinc-200">Como funciona</a>
            <a href="#integracoes" className="hover:text-zinc-200">Integrações</a>
            <a href="#planos" className="hover:text-zinc-200">Planos</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-lg px-3 py-1.5 text-xs text-zinc-300 hover:text-white">
              Entrar
            </Link>
            <Link
              href={BRAND.panelPath}
              className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-emerald-400"
            >
              Ver o painel
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-zinc-900">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(16,185,129,0.18),transparent)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] text-emerald-400">
            <LineChart size={12} />
            Rastreamento de vendas para tráfego pago
          </span>

          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold leading-tight text-white md:text-5xl">
            Pare de otimizar no escuro.<br />
            <span className="text-emerald-400">Saiba qual anúncio deu lucro.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-zinc-400">
            {BRAND.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={BRAND.panelPath}
              className="flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-emerald-400"
            >
              Ver o painel com dados de exemplo
              <ArrowRight size={15} />
            </Link>
            <a
              href="#como-funciona"
              className="rounded-lg border border-zinc-800 px-5 py-2.5 text-sm text-zinc-300 transition hover:border-zinc-700"
            >
              Como funciona
            </a>
          </div>

          <DashboardPreview />
        </div>
      </section>

      {/* Recursos */}
      <section id="recursos" className="border-b border-zinc-900 px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-semibold text-white">Tudo que a operação precisa medir</h2>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Um painel único para receita, custo e atribuição — sem planilha, sem exportar relatório de três lugares
            diferentes.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
                <feature.icon size={18} className="text-emerald-400" />
                <h3 className="mt-3 text-sm font-medium text-white">{feature.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{feature.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section id="como-funciona" className="border-b border-zinc-900 px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-semibold text-white">Em três passos</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <div key={step.title} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-xs font-semibold text-emerald-400">
                  {index + 1}
                </span>
                <h3 className="mt-3 text-sm font-medium text-white">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{step.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-4">
            <pre className="text-[11px] leading-relaxed text-zinc-400">
{`<script src="https://seudominio.com.br/utmax.js"
  data-pixel-id="px_sua_conta"
  data-checkout-hosts="pay.kiwify.com.br,pay.hotmart.com"
  async></script>`}
            </pre>
          </div>
        </div>
      </section>

      {/* Integrações */}
      <section id="integracoes" className="border-b border-zinc-900 px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-semibold text-white">Integrações prontas</h2>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Webhook com um clique para os principais checkouts e gateways do mercado — e uma API aberta para o resto.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {PLATFORMS.map((platform) => (
              <span
                key={platform.slug}
                className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-xs text-zinc-300"
              >
                <span className="h-2 w-2 rounded-full" style={{ background: platform.accent }} />
                {platform.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Planos */}
      <section id="planos" className="border-b border-zinc-900 px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-semibold text-white">Planos</h2>
          <p className="mt-2 text-sm text-zinc-400">Sem fidelidade. Cancele quando quiser.</p>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-xl border p-6 ${
                  plan.highlight ? 'border-emerald-500/40 bg-emerald-500/[0.06]' : 'border-zinc-800 bg-zinc-900/40'
                }`}
              >
                {plan.highlight && (
                  <span className="mb-3 inline-block rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-semibold text-black">
                    Mais usado
                  </span>
                )}
                <h3 className="text-sm font-medium text-white">{plan.name}</h3>
                <p className="mt-3 text-3xl font-semibold text-white">
                  {plan.price}
                  <span className="text-sm font-normal text-zinc-500">{plan.period}</span>
                </p>
                <p className="mt-2 text-xs text-zinc-400">{plan.description}</p>

                <ul className="mt-5 space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-xs text-zinc-300">
                      <Check size={13} className="mt-0.5 flex-shrink-0 text-emerald-400" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  href={BRAND.panelPath}
                  className={`mt-6 block rounded-lg px-3 py-2 text-center text-xs font-semibold transition ${
                    plan.highlight
                      ? 'bg-emerald-500 text-black hover:bg-emerald-400'
                      : 'border border-zinc-700 text-zinc-200 hover:bg-zinc-900'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-semibold text-white">Perguntas frequentes</h2>
          <div className="mt-6 space-y-3">
            {FAQ.map((item) => (
              <details key={item.q} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
                <summary className="cursor-pointer text-sm text-zinc-200">{item.q}</summary>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{item.a}</p>
              </details>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-8 text-center">
            <Smartphone size={20} className="text-emerald-400" />
            <h3 className="text-lg font-semibold text-white">Abra o painel e veja como fica</h3>
            <p className="max-w-md text-xs text-zinc-400">
              O painel já vem com um conjunto de dados de exemplo — dá para navegar por dashboard, relatórios e vendas
              antes de conectar qualquer checkout.
            </p>
            <Link
              href={BRAND.panelPath}
              className="mt-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-emerald-400"
            >
              Abrir o painel
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-900 px-4 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-xs text-zinc-600">
          <span>
            {BRAND.name} · {BRAND.tagline}
          </span>
          <span>{BRAND.supportEmail}</span>
        </div>
      </footer>
    </div>
  )
}

/** Mock estático do painel, só para a landing. */
function DashboardPreview() {
  const cards = [
    { label: 'Faturamento líquido', value: 'R$ 184.320,00' },
    { label: 'Investimento', value: 'R$ 61.740,00' },
    { label: 'Lucro', value: 'R$ 118.420,00' },
    { label: 'ROAS', value: '2,98x' },
  ]

  const rows = [
    { name: 'ADQ | Aceleração 20K | Frio', spend: 'R$ 24.100', revenue: 'R$ 88.400', roas: '3,67x' },
    { name: 'RMKT | Aceleração 20K', spend: 'R$ 9.320', revenue: 'R$ 41.900', roas: '4,49x' },
    { name: 'Search | Curso BIM', spend: 'R$ 15.880', revenue: 'R$ 33.100', roas: '2,08x' },
    { name: 'TT | Formação BIM', spend: 'R$ 12.440', revenue: 'R$ 20.920', roas: '1,68x' },
  ]

  return (
    <div className="mt-12 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 text-left shadow-2xl">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
            <p className="text-[11px] uppercase tracking-wide text-zinc-500">{card.label}</p>
            <p className="mt-1.5 text-lg font-semibold text-white">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-zinc-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-950 text-[10px] uppercase tracking-wide text-zinc-500">
            <tr>
              <th className="px-4 py-2 font-medium">Campanha</th>
              <th className="px-4 py-2 text-right font-medium">Investimento</th>
              <th className="px-4 py-2 text-right font-medium">Faturamento</th>
              <th className="px-4 py-2 text-right font-medium">ROAS</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name} className="border-t border-zinc-800/70">
                <td className="px-4 py-2 text-zinc-300">{row.name}</td>
                <td className="px-4 py-2 text-right text-zinc-400">{row.spend}</td>
                <td className="px-4 py-2 text-right text-zinc-200">{row.revenue}</td>
                <td className="px-4 py-2 text-right text-emerald-400">{row.roas}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
