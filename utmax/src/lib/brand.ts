// Identidade do produto. Trocar aqui muda o nome em todo o app.
export const BRAND = {
  name: 'UTMax',
  tagline: 'Rastreie suas vendas de forma precisa',
  description:
    'Saiba exatamente qual campanha, conjunto e anúncio gerou cada venda. Faturamento, lucro, ROAS e CPA em um único dashboard.',
  basePath: '/',
  panelPath: '/dashboard',
  supportEmail: 'suporte@utmax.com.br',
} as const

export const PANEL_NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { href: '/relatorios', label: 'Relatórios', icon: 'BarChart3' },
  { href: '/vendas', label: 'Vendas', icon: 'ShoppingCart' },
  { href: '/produtos', label: 'Produtos', icon: 'Package' },
  { href: '/contas-de-anuncio', label: 'Contas de anúncio', icon: 'Megaphone' },
  { href: '/integracoes', label: 'Integrações', icon: 'Plug' },
  { href: '/utm-builder', label: 'UTM Builder', icon: 'Link2' },
  { href: '/configuracoes', label: 'Configurações', icon: 'Settings' },
] as const
