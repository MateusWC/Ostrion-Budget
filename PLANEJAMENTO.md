# Planejamento de Lançamento — Ostrion (OrcaPro)

> Objetivo: lançar o SaaS em 24h, com cobrança de assinatura real, CRUD de orçamentos, geração de PDF e link público de orçamento.
> Execução autônoma pelo agente, com revisão e testes de bugs feitos pelo dev (usuário).

---

## 0. Decisões já tomadas

| Tema | Decisão | Motivo |
|---|---|---|
| Gateway de pagamento | **Mercado Pago** (não Stripe) | Público 100% brasileiro, PIX nativo, onboarding mais rápido, sem KYC longo |
| Modalidade de checkout | **Checkout Bricks** (não Checkout Pro, não Transparente) | Suporta recorrência (Pro não suporta), tokenização de cartão feita pelo MP (menos risco de segurança que o Transparente), menor esforço de dev que o Transparente |
| Hospedagem | **Railway** (em análise pelo usuário) — alternativa: Vercel Pro | Vercel Hobby é proibido para uso comercial pelos ToS; Railway não tem essa restrição e é mais barato que Vercel Pro |
| Domínio | Subdomínio gratuito da plataforma de deploy no dia 1, domínio próprio depois | Ganha tempo, domínio não bloqueia lançamento |
| Documentos legais | Criar Termos de Uso e Política de Privacidade do zero | Exigido para cobrar e para o Mercado Pago aprovar a conta |
| Credenciais Mercado Pago (TEST) | Já recebidas do usuário | Public Key + Access Token de sandbox, guardadas apenas em `.env.local` (nunca commitadas) |

### Pendências do usuário (bloqueiam etapas específicas)
- [ ] Confirmar plataforma de deploy definitiva (Railway vs Vercel Pro)
- [ ] CPF/CNPJ e dados da empresa para os documentos legais
- [ ] Credenciais de **produção** do Mercado Pago (quando for hora de sair do sandbox)
- [ ] Confirmar se mantém os preços atuais da landing (R$29 / R$79 / R$199) ou ajusta

---

## 0.1 Estratégia de construção: mock-first (híbrido)

Antes de conectar tudo ao banco/pagamento real, vamos construir as telas com **dados mockados** nos pontos onde a UX ainda precisa ser validada, e conectar **direto ao real** onde a tela é trivial ou onde o mock não reduz risco.

**Mock primeiro (validação visual rápida):**
- Dashboard (visão geral)
- Criar/editar orçamento (itens, cálculo de total, condições)
- Template de PDF
- Página pública do orçamento
- Tela de planos/assinatura (layout dos cards e botão de assinar)

**Direto real (sem mock, pois não compensa):**
- CRUD de clientes e empresas (telas simples, mockar seria trabalho duplicado)
- Integração com Mercado Pago (Checkout Bricks + webhook) — o risco está na integração, não na UI; mockar não reduz esse risco

**Regra importante:** todo mock deve seguir exatamente o formato do schema real definido na seção 1 (`budgets`, `budget_items`, `clients`, etc). Assim, ao trocar o mock pelos dados reais, só a função de busca de dados muda — os componentes de tela permanecem os mesmos.

---

## 0.2 Lista completa de telas

### Telas públicas (sem login)

| # | Tela | Rota | Status |
|---|---|---|---|
| 1 | Landing page | `/` | Já existe |
| 2 | Login / Cadastro (toggle) | `/auth` | Já existe (precisa do fix do bug) |
| 3 | Esqueci minha senha (estado dentro da tela de auth) | `/auth` | Falta |
| 4 | Redefinir senha (após clicar no link do email) | `/auth/redefinir-senha` | Falta |
| 5 | Página pública do orçamento (cliente final vê e aceita) | `/o/[token]` | Falta |
| 6 | Orçamento não encontrado / expirado (estado de erro da página pública) | `/o/[token]` | Falta |
| 7 | Termos de Uso | `/termos` | Falta |
| 8 | Política de Privacidade | `/privacidade` | Falta |
| 9 | Demo (estático, marketing) | `/demo` | Já existe |

### Telas autenticadas (dashboard)

| # | Tela | Rota | Status |
|---|---|---|---|
| 10 | Dashboard (visão geral) | `/dashboard` | Existe, com dados fake — trocar por real |
| 11 | Listagem de orçamentos | `/dashboard/orcamentos` | Falta |
| 12 | Criar orçamento (cliente + itens + condições) | `/dashboard/orcamentos/novo` | Falta |
| 13 | Editar/visualizar orçamento | `/dashboard/orcamentos/[id]` | Falta |
| 14 | Listagem de clientes | `/dashboard/clientes` | Falta |
| 15 | Criar/editar cliente (modal ou página) | `/dashboard/clientes` (modal) | Falta |
| 16 | Dados da empresa (nome, documento) | `/dashboard/empresa` | Falta |
| 17 | Perfil do usuário (nome, email, trocar senha) | `/dashboard/perfil` | Falta |
| 18 | Escolha de plano (cards Starter/Pro/Enterprise) | `/dashboard/planos` | Falta |
| 19 | Prosseguimento de pagamento (Checkout Bricks — cartão) | `/dashboard/planos/pagamento` | Falta |
| 20 | Confirmação de pagamento (sucesso / pendente / falhou) | `/dashboard/planos/confirmacao` | Falta |
| 21 | Gerenciar assinatura (status, cancelar, próxima cobrança) | `/dashboard/assinatura` | Falta |

### Estados extras (não são telas novas, mas precisam ser tratados dentro das telas acima)
- Empty state: dashboard sem orçamentos ainda, lista de clientes vazia (call-to-action pra criar o primeiro)
- Gating de plano: aviso/modal de "limite atingido, assine um plano" quando usuário free tenta passar do limite de orçamentos gratuitos
- Onboarding pós-cadastro: ao criar conta, definir nome da empresa (hoje não existe esse passo, e sem empresa nada funciona)

---

## 1. Fundação de Banco de Dados (Supabase)

### Situação atual
Tabelas existentes: `profiles`, `companies`, `company_users`, `budgets` (sem itens), `auth.users`.

### O que falta criar
1. **`clients`** — clientes da empresa (separar do texto solto que hoje fica dentro de `budgets`)
   - id, company_id (FK), name, document, phone, email, created_at
2. **`budget_items`** — itens de linha de cada orçamento
   - id, budget_id (FK), description, quantity, unit_price, total, order_index
3. **`plans`** — planos disponíveis (Starter/Professional/Enterprise)
   - id, name, price, billing_interval, features (jsonb), mercadopago_plan_id
4. **`subscriptions`** — assinatura ativa de cada empresa/usuário
   - id, company_id (FK), plan_id (FK), status (active/pending/cancelled/past_due), mercadopago_subscription_id, current_period_end
5. **`payments`** — histórico de pagamentos/transações
   - id, subscription_id (FK), mercadopago_payment_id, status, amount, paid_at
6. Alterar **`budgets`**: adicionar `client_id` (FK para `clients`), `public_token` (uuid para link público), `valid_until`, `payment_terms`

### RLS (Row Level Security) necessárias
- `clients`: usuário só vê/edita clientes da própria empresa (via `company_users`)
- `budget_items`: acesso segue o `budget_id` -> `company_id`
- Política de **leitura pública** em `budgets` e `budget_items`: permitir SELECT sem autenticação **somente** quando `status = 'sent'` e filtrando por `public_token` (não por id sequencial, para não expor todos os orçamentos)
- `subscriptions` e `payments`: leitura restrita ao próprio usuário/empresa; escrita só via `service_role` (webhook do backend, nunca do client)

### Passo a passo
1. Escrever migration SQL com as novas tabelas
2. Escrever políticas RLS para cada tabela nova
3. Aplicar migration no Supabase (SQL editor ou CLI)
4. Atualizar `supabase_schema.md` com o novo schema
5. Gerar tipos TypeScript (manual ou via `supabase gen types`) para uso no código

---

## 2. Autenticação e Empresa (ajustes)

### Bugs identificados no código atual
- `src/app/auth/page.tsx:51` — verificação de "email já existe" está comparando `id` com `formData.email`, o que está incorreto (a tabela `profiles` não tem coluna de email; `id` é uuid). Precisa ser corrigido ou removido (o próprio Supabase Auth já retorna erro de "User already registered").

### Passo a passo
1. Corrigir a verificação de duplicidade de email na página de cadastro
2. Ao cadastrar um usuário novo, criar automaticamente uma `company` padrão vinculada a ele (via `company_users` com role `owner`) — hoje isso não existe e sem isso o resto do sistema não tem "dono" de orçamento
3. Middleware/guard de rota para proteger `/dashboard/*` no server (hoje a proteção é só client-side, então a página pisca antes de redirecionar)

---

## 3. CRUD de Clientes e Empresas

### Passo a passo
1. Página `/dashboard/empresa` — editar dados da empresa (nome, documento)
2. Página `/dashboard/clientes` — listar clientes
3. Modal/formulário para criar e editar cliente (nome, documento, telefone, email)
4. Exclusão de cliente (soft delete ou validação se possui orçamentos vinculados)
5. API routes: `GET/POST /api/clients`, `PUT/DELETE /api/clients/[id]`

---

## 4. CRUD de Orçamentos

### Passo a passo
1. Página `/dashboard/orcamentos` — listagem com filtro por status (rascunho, enviado, aceito, rejeitado)
2. Página `/dashboard/orcamentos/novo` — formulário: selecionar cliente, adicionar itens (descrição, quantidade, valor unitário), cálculo automático de total, condições de pagamento, validade
3. Página `/dashboard/orcamentos/[id]` — visualizar/editar orçamento existente
4. Geração de `public_token` (uuid) no momento da criação, usado no link público
5. Ação "Marcar como enviado" — muda status e libera o link público
6. API routes: `GET/POST /api/budgets`, `GET/PUT/DELETE /api/budgets/[id]`, `POST/PUT/DELETE /api/budgets/[id]/items`

---

## 5. Geração de PDF

### Abordagem escolhida
Renderização client-side com `@react-pdf/renderer` (gera o PDF no browser, sem necessidade de serviço externo tipo Puppeteer — mais rápido de implementar em 24h e sem custo de infraestrutura extra).

### Passo a passo
1. Instalar `@react-pdf/renderer`
2. Criar componente de layout do PDF (logo, dados da empresa, dados do cliente, tabela de itens, total, condições de pagamento)
3. Botão "Download PDF" na página do orçamento e na página pública
4. Testar geração com orçamentos de 1 item e com muitos itens (quebra de página)

---

## 6. Link Público do Orçamento

### Passo a passo
1. Rota `src/app/o/[token]/page.tsx` (Server Component, sem autenticação)
2. Buscar orçamento via `public_token` usando client Supabase com RLS pública (não usar `service_role` aqui, para respeitar a política de segurança)
3. Layout apresentável: dados da empresa, itens, total, condições, botões de ação
4. Botões: "Aceitar orçamento" (atualiza status para `accepted`), "Baixar PDF", "Enviar via WhatsApp" (link `wa.me` com mensagem pré-formatada)
5. Página de erro amigável se o token não existir ou o orçamento não estiver com status `sent`/`accepted`

---

## 7. Cobrança e Assinatura (Mercado Pago — Checkout Bricks)

### Passo a passo
1. Instalar `@mercadopago/sdk-react` (client) e `mercadopago` (server, Node SDK)
2. Criar `src/lib/mercadopago.ts` com client configurado usando `MERCADOPAGO_ACCESS_TOKEN`
3. Cadastrar os planos (Starter/Professional/Enterprise) — via API do Mercado Pago (`preapproval_plan`) ou hardcoded no código, associando ao `plans` no banco
4. Página `/dashboard/planos` — mostra os 3 planos, botão "Assinar" abre o **Card Payment Brick**
5. Fluxo de assinatura:
   - Brick tokeniza o cartão no client
   - Frontend envia o token para `POST /api/subscriptions/create`
   - Backend chama a API de `preapproval` do Mercado Pago criando a assinatura recorrente
   - Backend grava registro em `subscriptions` com status `pending`
6. Endpoint `POST /api/webhooks/mercadopago`:
   - Recebe notificações de `subscription_preapproval` e `payment`
   - Valida a notificação (checar assinatura/segredo do webhook)
   - Atualiza `subscriptions.status` e insere registro em `payments`
7. Gating de funcionalidades: usuário sem assinatura ativa não pode criar orçamento além de um limite gratuito (ex: 3 orçamentos) — trava simples no backend antes de criar
8. Página de gerenciamento de assinatura: ver plano atual, status, cancelar (chama API do MP para cancelar o `preapproval`)

### Riscos a monitorar (revisão do dev pedida)
- Testar webhook com eventos simulados do Mercado Pago (sandbox tem ferramenta de simulação)
- Garantir que o Access Token de produção **nunca** vá para o repositório
- Tratar idempotência do webhook (Mercado Pago pode reenviar o mesmo evento)

---

## 8. Dashboard (dados reais)

### Passo a passo
1. Substituir os contadores fixos em zero por queries reais: total de orçamentos, clientes, valor total em orçamentos abertos
2. Botões de "Ação Rápida" — ligar de fato às rotas `/dashboard/orcamentos/novo` e `/dashboard/clientes`
3. Mostrar status da assinatura no header/dashboard (plano atual, badge de "Trial" ou "Ativo")

---

## 9. Documentos Legais

### Passo a passo
1. Criar `src/app/termos/page.tsx` — Termos de Uso (assinatura, cancelamento, reembolso, responsabilidades)
2. Criar `src/app/privacidade/page.tsx` — Política de Privacidade (dados coletados, uso do Supabase/Resend/Mercado Pago como subprocessadores, LGPD)
3. Linkar essas páginas no rodapé da landing e na página de cadastro (hoje os links em `auth/page.tsx:335-341` são `href="#"`, precisam apontar para as páginas reais)
4. **Pendente do usuário**: CPF/CNPJ e razão social para preencher os documentos corretamente

---

## 10. Deploy e Infraestrutura

### Passo a passo
1. Confirmar definitivamente Railway ou Vercel Pro
2. Criar projeto na plataforma escolhida, conectar ao repositório
3. Configurar todas as variáveis de ambiente em produção:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `RESEND_API_KEY`
   - `MERCADOPAGO_PUBLIC_KEY`, `MERCADOPAGO_ACCESS_TOKEN` (produção, quando disponível)
   - `NEXT_PUBLIC_SITE_URL` (para montar links públicos e redirects do OAuth)
4. Configurar URL de redirecionamento OAuth (Google) no Supabase para o domínio de produção
5. Configurar webhook do Mercado Pago apontando para a URL de produção
6. Deploy e teste ponta a ponta em produção: cadastro → login → criar empresa → criar cliente → criar orçamento → gerar PDF → enviar link público → assinar plano → confirmar liberação via webhook

---

## 11. Ordem de execução recomendada (para não se perder)

1. **Telas com mock data** (seção 0.1 e 0.2) — Dashboard, criar/editar orçamento, template de PDF, página pública, tela de planos
2. **Revisão do usuário** sobre o visual/UX das telas mockadas antes de conectar ao real
3. Banco de dados e RLS (seção 1)
4. Ajustes de autenticação/empresa (seção 2)
5. CRUD de clientes e empresas — direto real, sem mock (seção 3)
6. CRUD de orçamentos — trocar mock pelos dados reais (seção 4)
7. Dashboard com dados reais — trocar mock pelos dados reais (seção 8)
8. Link público — trocar mock pelos dados reais (seção 6)
9. Geração de PDF — validar com dados reais (seção 5)
10. Cobrança com Mercado Pago — construída direto contra o sandbox, sem mock (seção 7) — a mais sensível, feita com calma
11. Documentos legais (seção 9)
12. Deploy (seção 10)
13. Teste ponta a ponta e correção de bugs (revisão do dev)

---

## 12. Fora do escopo das 24h (backlog pós-lançamento)

- Testes automatizados (unitários/e2e)
- Múltiplos usuários por empresa com convite por email (a tabela `company_users` já permite, mas o fluxo de convite não será feito agora)
- Emissão de nota fiscal
- Customização de template de PDF por empresa (logo próprio, cores)
- Internacionalização (só pt-BR por agora)
- Domínio próprio (fica para depois do lançamento inicial)
