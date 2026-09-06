# Deploy do UTMax na Vercel

O UTMax é um app independente dentro deste repositório. A Vercel precisa saber
que a raiz do projeto é a pasta `utmax/` — o resto é detectado sozinho (Next.js 16).

## 1. Importar o projeto

1. Acesse <https://vercel.com/new> e escolha o repositório `williaminu2/aceleracao-20k`.
2. Em **Root Directory**, clique em *Edit* e selecione **`utmax`**. Este é o único passo
   que não pode ser esquecido: sem ele a Vercel tenta buildar o sistema 20K.
3. **Branch**: `claude/utmfy-like-system-0z3sc9` (ou `main`, depois do merge).
4. Framework Preset: *Next.js* (já vem detectado). Build e install ficam no padrão.

## 2. Variáveis de ambiente

Cadastre as três antes do primeiro deploy, em **Settings → Environment Variables**,
marcando Production, Preview e Development:

| Variável | Onde pegar no Supabase | Observação |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Settings → API → Project URL | vai para o navegador |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Settings → API → anon public | vai para o navegador |
| `SUPABASE_SERVICE_ROLE_KEY` | Settings → API → service_role | **só servidor** |

> A `service_role` ignora as regras de RLS. Ela **nunca** pode receber o prefixo
> `NEXT_PUBLIC_` — isso a exporia no bundle do navegador.

Sem essas variáveis o deploy funciona, mas abre em modo demonstração: dados de
exemplo e nenhuma gravação.

## 3. Banco de dados

No projeto Supabase, SQL Editor → cole e execute `utmax/supabase/schema.sql`.
Ele cria as tabelas, os índices e as políticas de RLS.

Em **Authentication → URL Configuration**, coloque o domínio da Vercel em
*Site URL* para os e-mails de confirmação apontarem para o lugar certo.

## 4. Depois do primeiro deploy

1. Abra `https://SEU-DOMINIO.vercel.app/login` e crie o usuário. A conta interna
   (`utmax_accounts`) é criada sozinha no primeiro acesso ao painel.
2. Em **Integrações**, copie o snippet do script — ele já vem com o domínio certo —
   e cole nas páginas de venda.
3. Ainda em Integrações, gere a URL de webhook de cada checkout que você usa e
   cole na plataforma correspondente.

> **Atenção ao trocar de domínio:** as URLs de webhook contêm o domínio. Se você
> adicionar um domínio próprio depois, gere/copie as URLs de novo e atualize nos
> checkouts, senão as vendas param de chegar.

## 5. Custos e limites

- Os limites da Vercel são **por conta**, não por projeto: o consumo do UTMax
  soma ao dos seus outros projetos.
- O plano Hobby não permite uso comercial e não cobra excedente — ele para de
  servir ao bater um teto. O Pro custa por assento e inclui crédito de uso.
- No Pro, **Settings → Billing → Spend Management** trava um limite de gasto.
- O que mais cresce aqui é a tabela `utmax_events` (uma linha por visita).
  Vale agendar uma limpeza periódica:

```sql
delete from utmax_events where created_at < now() - interval '90 days';
```

## Alternativa sem Vercel

O app é um Next.js comum: `npm ci && npm run build && npm start` roda em qualquer
VPS, Railway, Render ou Fly.io. As mesmas três variáveis de ambiente valem.
