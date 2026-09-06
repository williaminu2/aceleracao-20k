# UTMax — rastreamento de vendas por UTM

Aplicação **independente** (Next.js 16 + Supabase), no modelo da UTMify: rastreia a origem de cada venda,
cruza com o investimento em anúncios e mostra faturamento, lucro, ROAS e CPA por campanha, conjunto e anúncio.

> Este projeto não compartilha código, build nem dependências com o sistema 20K que vive na raiz do repositório.

## Rodando

```bash
cd utmax
npm install
npm run dev     # http://localhost:3000
```

Sem `.env.local` o app abre em **modo demonstração**: o painel carrega um conjunto de dados de exemplo
(30 dias de vendas, investimento e tráfego) e nada é gravado.

Para publicar (Vercel, VPS, Railway), veja [DEPLOY.md](./DEPLOY.md).

## Ligando o banco

1. Crie um projeto no Supabase e rode `supabase/schema.sql` no SQL Editor.
2. Copie `.env.example` para `.env.local` e preencha as três variáveis.
3. Reinicie o servidor e crie um usuário em `/login`. A conta (`utmax_accounts`) é criada no primeiro acesso ao painel.

## Estrutura

| Caminho | O que é |
| --- | --- |
| `src/app/page.tsx` | Landing page do produto |
| `src/app/(painel)/` | Painel: dashboard, relatórios, vendas, produtos, contas de anúncio, integrações, UTM builder, configurações |
| `src/app/api/` | API: ingestão de pedidos, webhooks, rastreamento e leitura do painel |
| `src/lib/metrics.ts` | Catálogo de métricas e todo o cálculo (ROAS, CPA, lucro, funil, quebras por UTM) |
| `src/lib/platforms.ts` | Catálogo de checkouts e normalização dos webhooks |
| `src/lib/server/store.ts` | Acesso ao Supabase (service role) com fallback para os dados de demonstração |
| `public/utmax.js` | Script de rastreamento instalado nas páginas de venda |
| `supabase/schema.sql` | Tabelas, índices e políticas de RLS |

## Como o rastreamento funciona

1. **Script** — `utmax.js` lê as UTMs e os click ids (`fbclid`, `gclid`, `ttclid`) da URL, guarda por 90 dias
   (localStorage + cookie), injeta os parâmetros nos links do checkout e envia `pageview` / `initiate_checkout`.
2. **Checkout** — a plataforma recebe os parâmetros junto do pedido e os devolve no webhook.
3. **Webhook** — `POST /api/webhooks/{plataforma}?token=...` normaliza o payload (status, valores, cliente, UTMs)
   e grava o pedido. O mesmo `orderId` é atualizado a cada mudança de status.
4. **Investimento** — lançado manualmente ou importado em lote na página *Contas de anúncio*.
5. **Painel** — cruza pedidos, eventos e investimento no período filtrado.

### API de vendas

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "x-api-token: SEU_TOKEN" \
  -d '{
    "orderId": "ORD-123",
    "platform": "MeuCheckout",
    "paymentMethod": "pix",
    "status": "paid",
    "createdAt": "2026-09-06 12:00:00",
    "approvedDate": "2026-09-06 12:03:00",
    "customer": { "name": "Ana", "email": "ana@email.com", "country": "BR" },
    "products": [{ "id": "p1", "name": "Curso", "quantity": 1, "priceInCents": 99700 }],
    "trackingParameters": { "utm_source": "FB", "utm_campaign": "ADQ|120215487" },
    "commission": { "totalPriceInCents": 99700, "gatewayFeeInCents": 6979, "userCommissionInCents": 92721, "currency": "BRL" }
  }'
```

Status aceitos: `waiting_payment`, `paid`, `refused`, `refunded`, `chargedback`.

### Webhooks suportados

Kiwify, Hotmart, Eduzz, Monetizze, Braip, PerfectPay, Ticto, CartPanda, Kirvano, Pepper, Lastlink, Doppus,
Greenn, Payt, Appmax, Yampi, Shopify e ClickBank. Cada plataforma tem um mapa de campos em `src/lib/platforms.ts`,
com fallback genérico para payloads fora do padrão — se algum checkout mudar o formato, ajuste o mapa dele ali.

## Métricas

O cálculo de cada número está em `src/lib/metrics.ts` e a explicação aparece no painel, em *Configurações → Glossário*.
Resumo dos principais:

- **Faturamento líquido** — soma do valor recebido nas vendas aprovadas, sem taxas.
- **Lucro** — faturamento líquido − investimento − reembolsos − chargebacks.
- **ROAS** — faturamento líquido ÷ investimento. **ROI** — lucro ÷ investimento.
- **CPA** — investimento ÷ vendas aprovadas. **Ticket médio** — faturamento bruto ÷ vendas aprovadas.
