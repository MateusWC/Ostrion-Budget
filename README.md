# Ostrion

Plataforma gratuita para criação, gestão e compartilhamento de orçamentos profissionais.

O Ostrion permite que empresas cadastrem seus dados, gerenciem clientes, criem orçamentos com múltiplos itens, gerem PDFs, compartilhem um link público e recebam o aceite do cliente com código de segurança.

> **Versão pública / open source.** Esta versão foi preparada para publicação no GitHub. A integração de pagamentos (Mercado Pago) e o rastreamento de conversões (Meta Pixel + Conversions API) existiam na versão comercial do projeto e **foram removidos** por completo. O aplicativo agora é gratuito, sem cobrança e sem rastreamento de marketing.

## Funcionalidades

- Autenticação com e-mail e senha (Supabase Auth)
- Dashboard com visão geral dos orçamentos
- Cadastro e reutilização de clientes
- Criação de orçamentos com itens, quantidades, descontos e condições
- Geração de PDF profissional no navegador
- Link público do orçamento + código de segurança de 4 dígitos para aceite
- Isolamento de dados por empresa via Row Level Security (RLS)
- Layout responsivo (desktop e mobile)

## Stack

- [Next.js 15](https://nextjs.org/) (App Router)
- [React 19](https://react.dev/) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [Supabase](https://supabase.com/) (Postgres, Auth e RLS)
- [@react-pdf/renderer](https://react-pdf.org/) para os PDFs
- [Resend](https://resend.com/) para e-mails transacionais

## Estrutura

```
src/
  app/
    api/                 # Rotas de API (budgets, clients, company, auth)
    dashboard/           # Área autenticada
    o/[token]/           # Página pública do orçamento
    auth/                # Login e cadastro
    legal/               # Privacidade, termos, segurança e cookies
  components/            # Componentes reutilizáveis (PDF, ícone)
  lib/                   # Clientes Supabase, tipos e utilitários
  middleware.ts          # Proteção das rotas /dashboard
scripts/
  schema.sql             # Schema completo do banco + RLS + funções públicas
  run-migration.js       # Executa o schema via DATABASE_URL
  db-query.js            # Consulta auxiliar
  upload-templates.js    # Configura templates de e-mail no Supabase
supabase/                # Configuração local do Supabase (opcional)
```

## Como rodar localmente

### 1. Pré-requisitos

- Node.js 20+
- Um projeto Supabase (free tier serve)

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha:

```bash
cp .env.example .env.local
```

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Sim | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sim | Chave pública (anon) do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Sim | Chave service role, usada apenas no servidor |
| `NEXT_PUBLIC_SITE_URL` | Sim | URL pública do site (ex.: `http://localhost:3000`) |
| `RESEND_API_KEY` | Opcional | Envio de e-mails transacionais |
| `DATABASE_URL` | Opcional | Conexão direta com o Postgres, usada só pelos scripts |

> Nunca versione `.env.local`. O arquivo já está no `.gitignore`.

### 4. Criar o banco

No SQL Editor do Supabase, execute o conteúdo de [`scripts/schema.sql`](scripts/schema.sql).

O script cria as tabelas, ativa RLS, cria o trigger que gera perfil + empresa no cadastro e define as funções públicas `get_public_budget` e `accept_public_budget`.

Alternativa via linha de comando:

```bash
# Defina DATABASE_URL no .env.local
node scripts/run-migration.js
```

### 5. Rodar

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev        # ambiente de desenvolvimento
npm run build      # build de produção
npm run start      # servidor de produção
npm run lint       # ESLint (CLI)
npm run typecheck  # TypeScript sem emitir arquivos
npm test           # testes unitários (Vitest)
npm run test:watch # testes em modo watch
```

## Testes

Os testes unitários ficam em `src/**/*.test.ts` e usam [Vitest](https://vitest.dev/).

```bash
npm test
```

A integração contínua (`.github/workflows/ci.yml`) roda lint, typecheck, testes e build em cada push/PR para `main`.

## Páginas legais

A página `/legal` é a fonte única de privacidade, termos, segurança, LGPD e cookies. As rotas antigas `/privacidade` e `/termos` redirecionam para as âncoras correspondentes.

## Segurança

- RLS habilitado em todas as tabelas; cada usuário acessa apenas os dados da própria empresa.
- O acesso público ao orçamento é feito exclusivamente por funções `SECURITY DEFINER` que exigem o token do orçamento.
- O código de aceite **nunca** é enviado ao navegador; a validação acontece no banco.
- Rotas de API validam a sessão e a propriedade da empresa em todas as operações.
- Cabeçalhos de segurança (CSP, HSTS, `X-Frame-Options`, `nosniff`, etc.) configurados em `next.config.ts`.
- Erros internos do banco não são expostos ao cliente.

Encontrou uma vulnerabilidade? Veja [`SECURITY.md`](SECURITY.md).

## Licença

Distribuído sob a licença MIT. Veja [`LICENSE`](LICENSE).
