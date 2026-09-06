import type { NextRequest } from 'next/server'
import { json, resolveAccount } from '@/lib/server/request'
import {
  createCredential,
  createIntegration,
  getAccountInfo,
  isConfigured,
  listAdAccounts,
  listCredentials,
  listIntegrations,
} from '@/lib/server/store'
import { PLATFORMS, platformBySlug } from '@/lib/platforms'

export const dynamic = 'force-dynamic'

/** Dados da página de integrações: pixel, webhooks, credenciais e contas de anúncio. */
export async function GET(request: NextRequest) {
  const { accountId, demo } = await resolveAccount(request)

  const [account, integrations, credentials, adAccounts] = await Promise.all([
    getAccountInfo(accountId),
    listIntegrations(accountId),
    listCredentials(accountId),
    listAdAccounts(accountId),
  ])

  return json({
    demo,
    persistence: isConfigured(),
    account,
    integrations,
    credentials,
    adAccounts,
    platforms: PLATFORMS,
  })
}

/** Cria uma integração de webhook ou uma credencial de API. */
export async function POST(request: NextRequest) {
  const { accountId, demo } = await resolveAccount(request)

  let body: { action?: string; platform?: string; name?: string }
  try {
    body = await request.json()
  } catch {
    return json({ message: 'JSON inválido.' }, 400)
  }

  if (body.action === 'create-integration') {
    if (!body.platform || !platformBySlug(body.platform)) {
      return json({ message: 'Plataforma inválida.' }, 422)
    }
    const integration = await createIntegration(accountId, body.platform)
    return json({ demo, integration })
  }

  if (body.action === 'create-credential') {
    const credential = await createCredential(accountId, body.name?.trim() || 'Nova credencial')
    return json({ demo, credential })
  }

  return json({ message: 'Ação não reconhecida.' }, 422)
}
