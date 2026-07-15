-- ============================================
-- OrcaPro (Ostrion) - Schema Inicial
-- ============================================

-- Extensao para UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. companies (perfil da empresa)
-- ============================================
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  document TEXT,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios veem suas proprias empresas" ON companies
  FOR SELECT TO authenticated
  USING (owner_id = (SELECT auth.uid()));

CREATE POLICY "Usuarios podem criar empresa" ON companies
  FOR INSERT TO authenticated
  WITH CHECK (owner_id = (SELECT auth.uid()));

CREATE POLICY "Usuarios podem editar suas empresas" ON companies
  FOR UPDATE TO authenticated
  USING (owner_id = (SELECT auth.uid()))
  WITH CHECK (owner_id = (SELECT auth.uid()));

-- ============================================
-- 2. clients (clientes da empresa)
-- ============================================
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  document TEXT,
  phone TEXT,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios veem clientes da sua empresa" ON clients
  FOR SELECT TO authenticated
  USING (company_id IN (
    SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
  ));

CREATE POLICY "Usuarios podem criar clientes" ON clients
  FOR INSERT TO authenticated
  WITH CHECK (company_id IN (
    SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
  ));

CREATE POLICY "Usuarios podem editar clientes" ON clients
  FOR UPDATE TO authenticated
  USING (company_id IN (
    SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
  ))
  WITH CHECK (company_id IN (
    SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
  ));

CREATE POLICY "Usuarios podem deletar clientes" ON clients
  FOR DELETE TO authenticated
  USING (company_id IN (
    SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
  ));

-- ============================================
-- 3. budgets (cabecalho do orcamento)
-- ============================================
CREATE TABLE budgets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  client_name TEXT NOT NULL,
  client_document TEXT,
  client_phone TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'accepted', 'rejected')),
  total NUMERIC(12,2) NOT NULL DEFAULT 0,
  public_token TEXT UNIQUE,
  valid_until DATE,
  payment_terms TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

-- Usuario autenticado ve seus orcamentos
CREATE POLICY "Usuarios veem seus orcamentos" ON budgets
  FOR SELECT TO authenticated
  USING (company_id IN (
    SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
  ));

-- Usuario autenticado pode criar
CREATE POLICY "Usuarios podem criar orcamentos" ON budgets
  FOR INSERT TO authenticated
  WITH CHECK (company_id IN (
    SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
  ));

-- Usuario autenticado pode editar
CREATE POLICY "Usuarios podem editar orcamentos" ON budgets
  FOR UPDATE TO authenticated
  USING (company_id IN (
    SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
  ))
  WITH CHECK (company_id IN (
    SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
  ));

-- Usuario autenticado pode deletar
CREATE POLICY "Usuarios podem deletar orcamentos" ON budgets
  FOR DELETE TO authenticated
  USING (company_id IN (
    SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
  ));

-- Publico pode ver orcamentos com status 'sent' ou 'accepted' via public_token
CREATE POLICY "Publico ve orcamentos enviados" ON budgets
  FOR SELECT TO anon
  USING (status IN ('sent', 'accepted'));

-- ============================================
-- 4. budget_items (itens de linha)
-- ============================================
CREATE TABLE budget_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  budget_id UUID NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity NUMERIC(10,2) NOT NULL DEFAULT 1,
  unit_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  total NUMERIC(12,2) NOT NULL DEFAULT 0,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;

-- Usuario ve itens dos seus orcamentos
CREATE POLICY "Usuarios veem itens dos seus orcamentos" ON budget_items
  FOR SELECT TO authenticated
  USING (budget_id IN (
    SELECT id FROM budgets WHERE company_id IN (
      SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
    )
  ));

-- Publico ve itens de orcamentos enviados
CREATE POLICY "Publico ve itens de orcamentos enviados" ON budget_items
  FOR SELECT TO anon
  USING (budget_id IN (
    SELECT id FROM budgets WHERE status IN ('sent', 'accepted')
  ));

-- Usuario pode criar/editar/deletar itens dos seus orcamentos
CREATE POLICY "Usuarios podem gerenciar itens" ON budget_items
  FOR INSERT TO authenticated
  WITH CHECK (budget_id IN (
    SELECT id FROM budgets WHERE company_id IN (
      SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
    )
  ));

CREATE POLICY "Usuarios podem editar itens" ON budget_items
  FOR UPDATE TO authenticated
  USING (budget_id IN (
    SELECT id FROM budgets WHERE company_id IN (
      SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
    )
  ))
  WITH CHECK (budget_id IN (
    SELECT id FROM budgets WHERE company_id IN (
      SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
    )
  ));

CREATE POLICY "Usuarios podem deletar itens" ON budget_items
  FOR DELETE TO authenticated
  USING (budget_id IN (
    SELECT id FROM budgets WHERE company_id IN (
      SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
    )
  ));

-- ============================================
-- 5. plans (planos de assinatura)
-- ============================================
CREATE TABLE plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  billing_interval TEXT NOT NULL DEFAULT 'monthly',
  features JSONB DEFAULT '[]',
  mercadopago_plan_id TEXT,
  highlighted BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE plans ENABLE ROW LEVEL SECURITY;

-- Publico pode ver planos
CREATE POLICY "Todos podem ver planos" ON plans
  FOR SELECT TO anon, authenticated
  USING (true);

-- ============================================
-- 6. subscriptions (assinaturas)
-- ============================================
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES plans(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('active', 'pending', 'cancelled', 'past_due')),
  mercadopago_subscription_id TEXT,
  mercadopago_preapproval_id TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios veem suas assinaturas" ON subscriptions
  FOR SELECT TO authenticated
  USING (company_id IN (
    SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
  ));

-- ============================================
-- 7. payments (historico de pagamentos)
-- ============================================
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  mercadopago_payment_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  amount NUMERIC(12,2) NOT NULL,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios veem seus pagamentos" ON payments
  FOR SELECT TO authenticated
  USING (company_id IN (
    SELECT id FROM companies WHERE owner_id = (SELECT auth.uid())
  ));

-- ============================================
-- 8. profiles (perfil do usuario)
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios veem seus perfis" ON profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()));

CREATE POLICY "Usuarios podem editar seus perfis" ON profiles
  FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

-- ============================================
-- Trigger para criar profile automaticamente no signup
-- ============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ============================================
-- Indices para performance
-- ============================================
CREATE INDEX idx_budgets_company_id ON budgets(company_id);
CREATE INDEX idx_budgets_status ON budgets(status);
CREATE INDEX idx_budgets_public_token ON budgets(public_token);
CREATE INDEX idx_budget_items_budget_id ON budget_items(budget_id);
CREATE INDEX idx_clients_company_id ON clients(company_id);
CREATE INDEX idx_subscriptions_company_id ON subscriptions(company_id);
CREATE INDEX idx_payments_company_id ON payments(company_id);

-- ============================================
-- Expor tabelas via Data API
-- ============================================
GRANT SELECT, INSERT, UPDATE, DELETE ON companies TO authenticated;
GRANT SELECT ON companies TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON clients TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON budgets TO authenticated;
GRANT SELECT ON budgets TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON budget_items TO authenticated;
GRANT SELECT ON budget_items TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON profiles TO authenticated;

GRANT SELECT ON plans TO authenticated, anon;

GRANT SELECT ON subscriptions TO authenticated;

GRANT SELECT ON payments TO authenticated;
