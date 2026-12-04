# Ostrion

[![CI](https://github.com/MateusWC/Ostrion-Budget/actions/workflows/ci.yml/badge.svg)](https://github.com/MateusWC/Ostrion-Budget/actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg)](LICENSE)

Plataforma gratuita para criação, gestão e compartilhamento de orçamentos profissionais.

O Ostrion permite que empresas cadastrem seus dados, gerenciem clientes, criem orçamentos com múltiplos itens, gerem PDFs, compartilhem um link público e recebam o aceite do cliente com código de segurança.

> **Versão pública / open source.** Esta versão foi preparada para publicação no GitHub. A integração de pagamentos (Mercado Pago) e o rastreamento de conversões (Meta Pixel + Conversions API) existiam na versão comercial do projeto e **foram removidos** por completo. O aplicativo agora é gratuito, sem cobrança e sem rastreamento de marketing.

## Funcionalidades

- Autenticação com e-mail e senha (Supabase Auth)
- Dashboard com visão geral dos orçamentos
- Cadastro e reutilização de clientes
- Criação de orçamentos com itens, quantidades, descontos e condições de pagamento
- Geração de PDF profissional no navegador
- Link público do orçamento + código de segurança de 4 dígitos para aceite
- Isolamento de dados por empresa via Row Level Security (RLS)
- Layout responsivo (desktop e mobile)
- Página de demonstração estática em `/demo` (não exige login nem banco)

## Stack

- [Next.js 15](https://nextjs.org/) (App Router)
- [React 19](https://react.dev/) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [Supabase](https://supabase.com/) (Postgres, Auth e RLS)
- [@react-pdf/renderer](https://react-pdf.org/) para os PDFs
- [Vitest](https://vitest.dev/) para os testes unitários

## Estrutura

```
src/
  app/
    api/                 # Rotas de API (budgets, clients, company, auth)
    auth/                # Login, cadastro e callback de autenticação
    dashboard/           # Área autenticada (orçamentos, clientes, empresa, suporte)
    o/[token]/           # Página pública do orçamento
    demo/                # Demonstração estática do orçamento
    legal/               # Privacidade, termos, segurança, LGPD e cookies
    privacidade/         # Redireciona para /legal#privacidade
    termos/              # Redireciona para /legal#termos
  components/            # BudgetPDF, OstrionIcon
  lib/                   # Clientes Supabase e utilitários de formatação
  types/                 # Tipos compartilhados
  middleware.ts          # Proteção das rotas /dashboard
scripts/
  schema.sql             # Schema completo do banco + RLS + funções públicas
  run-migration.js       # Executa o schema via DATABASE_URL
  db-query.js            # Consulta auxiliar no Postgres
  upload-templates.js    # Configura SMTP e templates de e-mail no Supabase
email-templates/         # HTML dos e-mails de confirmação e recuperação de senha
```

## Rotas principais

| Rota | Descrição |
| --- | --- |
| `/` | Landing page |
| `/auth` | Login e cadastro |
| `/demo` | Demonstração estática de um orçamento |
| `/dashboard` | Painel autenticado |
| `/dashboard/orcamentos` | Lista de orçamentos |
| `/dashboard/orcamentos/novo` | Criação de orçamento |
| `/dashboard/clientes` | Gestão de clientes |
| `/dashboard/empresa` | Dados da empresa |
| `/o/[token]` | Página pública do orçamento |
| `/legal` | Privacidade, termos, segurança, LGPD e cookies |

## Como rodar localmente

### 1. Pré-requisitos

- [Node.js](https://nodejs.org/) 20 ou superior
- [npm](https://www.npmjs.com/) (incluído no Node.js)
- Um projeto [Supabase](https://supabase.com/) (o plano gratuito atende)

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
| `RESEND_API_KEY` | Opcional | Usada pelos scripts de templates de e-mail |
| `DATABASE_URL` | Opcional | Conexão direta com o Postgres, usada só pelos scripts |
| `NEXT_PUBLIC_SITE_URL` | Opcional | Reservada para links absolutos; hoje os links usam a origem do navegador |

> Nunca versione `.env.local`. O arquivo já está no `.gitignore`.

### 4. Criar o banco

No **SQL Editor** do Supabase, execute o conteúdo de [`scripts/schema.sql`](scripts/schema.sql).

O script cria as tabelas, ativa RLS, cria o trigger que gera perfil + empresa no cadastro e define as funções públicas `get_public_budget` e `accept_public_budget`.

Alternativa via linha de comando:

```bash
# Defina DATABASE_URL no .env.local
node scripts/run-migration.js
```

### 5. Configurar o Supabase Auth

No painel do Supabase, em **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000` (ou a URL de produção)
- **Redirect URLs:**
  - `http://localhost:3000/auth`
  - `http://localhost:3000/auth/callback`
  - `https://SEU-DOMINIO/auth`
  - `https://SEU-DOMINIO/auth/callback`

Em **Authentication → Providers → Email**, mantenha o provedor habilitado. Se quiser usar os templates deste repositório, veja [Templates de e-mail](#templates-de-e-mail).

### 6. Rodar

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

## Deploy na Vercel

1. Importe o repositório na [Vercel](https://vercel.com/new).
2. Configure as variáveis de ambiente do projeto:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` (opcional)
   - `RESEND_API_KEY` (opcional)
3. Faça o deploy. O framework é detectado automaticamente (Next.js).
4. Adicione a URL de produção nas **Redirect URLs** do Supabase Auth.

O build não depende de banco no momento da compilação; ele só precisa das variáveis `NEXT_PUBLIC_*` e da service role definidas.

## Templates de e-mail

Os arquivos em [`email-templates/`](email-templates/) são os HTMLs de confirmação de cadastro e redefinição de senha. Para aplicá-los via API do Supabase:

```bash
# Defina no ambiente (não versione esses valores)
SUPABASE_PROJECT_REF=seu-project-ref
SUPABASE_ACCESS_TOKEN=seu-personal-access-token
RESEND_API_KEY=sua-chave-resend

node scripts/upload-templates.js
```

O script configura o SMTP do Resend e os templates de confirmação/recuperação no projeto Supabase.

## Segurança

- RLS habilitado em todas as tabelas; cada usuário acessa apenas os dados da própria empresa.
- O acesso público ao orçamento é feito exclusivamente por funções `SECURITY DEFINER` que exigem o token do orçamento.
- O código de aceite **não é exposto na página pública**; a validação acontece no banco, com bloqueio após 5 tentativas por 15 minutos. O código só aparece para o dono autenticado, que precisa compartilhá-lo com o cliente.
- Rotas de API validam a sessão e a propriedade da empresa em todas as operações.
- Cabeçalhos de segurança (CSP, HSTS, `X-Frame-Options`, `nosniff`, etc.) configurados em `next.config.ts`.
- Erros internos do banco não são expostos ao cliente.

Encontrou uma vulnerabilidade? Veja [`SECURITY.md`](SECURITY.md).

## Páginas legais

A página `/legal` é a fonte única de privacidade, termos, segurança, LGPD e cookies. As rotas antigas `/privacidade` e `/termos` redirecionam para as âncoras correspondentes.

## Contribuindo

1. Faça um fork do projeto.
2. Crie uma branch: `git checkout -b feat/minha-feature`.
3. Faça as alterações e rode `npm run lint`, `npm run typecheck` e `npm test`.
4. Abra um pull request descrevendo a mudança.

Para vulnerabilidades, **não abra issue pública** — siga o [`SECURITY.md`](SECURITY.md).

## Licença

Distribuído sob a licença MIT. Veja [`LICENSE`](LICENSE).

## Contato

- E-mail: [suporte@ostrion.com.br](mailto:suporte@ostrion.com.br)
- Repositório: [github.com/MateusWC/Ostrion-Budget](https://github.com/MateusWC/Ostrion-Budget)
